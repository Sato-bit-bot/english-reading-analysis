// Regression tests for the IELTS vocabulary feature:
//   1. SKILL.md + references/vocabulary.md carry the inline <u class="v"> + word-list contract.
//   2. assets/template.html provides the styles and sample structure for u.v / table.vt / table.et.
//   3. The DSH host prompt injects vocabulary.md and passes the contract to llm.stream; the SSE
//      stream, style.css and PDF HTML paths all carry the vocabulary markup and word list.

import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { PassThrough, Readable } from 'node:stream'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (rel) => readFileSync(join(root, rel), 'utf8')

// 1. Skill rules and packaged skill copy
const skill = read('SKILL.md')
assert.match(skill, /name: english-reading-analysis/, 'SKILL.md name frontmatter missing')
assert.match(skill, /<u class="v">/, 'SKILL.md must mention <u class="v">')
assert.match(skill, /雅思重点词汇/, 'SKILL.md must require the vocabulary section')
assert.match(skill, /常见搭配/, 'SKILL.md must require collocations')
assert.ok(
  skill.indexOf('雅思重点词汇（单词表）') < skill.indexOf('## 六、长难句拆解') || skill.includes('## 五、雅思重点词汇'),
  'vocabulary section should be placed before long-sentence breakdown',
)
assert.ok(existsSync(join(root, 'references', 'vocabulary.md')), 'references/vocabulary.md missing')
const vocabRef = read('references/vocabulary.md')
for (const token of ['class="vt"', 'class="vrow"', 'class="w"', 'class="m"', 'class="c"', 'class="et"', '<u class="v">']) {
  assert.ok(vocabRef.includes(token), `vocabulary.md missing ${token}`)
}

const syncedDir = join(root, 'dsh-plugin', 'skills', 'english-reading-analysis')
if (existsSync(syncedDir)) {
  assert.ok(existsSync(join(syncedDir, 'references', 'vocabulary.md')), 'sync-skill.mjs must copy vocabulary.md')
  assert.ok(
    read('dsh-plugin/skills/english-reading-analysis/SKILL.md').includes('雅思重点词汇'),
    'packaged SKILL.md is stale — run node dsh-plugin/sync-skill.mjs',
  )
}

// 2. Template stylesheet and skeleton
const template = read('assets/template.html')
const cssMatch = /<style>([\s\S]*?)<\/style>/i.exec(template)
assert.ok(cssMatch, 'template.html <style> missing')
const css = cssMatch[1]
for (const rule of ['u.v{', 'table.vt{', 'table.et{', 'tr.vrow{', 'h4.vgrp{']) {
  assert.ok(css.includes(rule), `template CSS missing ${rule}`)
}
assert.ok(css.includes('table-layout:fixed'), 'table.vt / table.et should use fixed layout against overflow')
for (const cls of ['class="vgrp"', 'class="vt"', 'class="vrow"', 'class="idx"', 'class="w"', 'class="m"', 'class="c"']) {
  assert.ok(template.includes(cls), `template body missing ${cls}`)
}
assert.ok(template.includes('u class="v"'), 'template body should demonstrate <u class="v">')
// Column widths sum must fit A4 content width (210 - 14 - 13 = 183mm): fixed 8 + 28 + 50 = 86mm, remainder 97mm
assert.ok(css.includes('col.c-idx{width:11mm}') && css.includes('col.c-w{width:27mm}') && css.includes('col.c-m{width:48mm}'),
  'colgroup width classes must match fixed column widths')

// 3. DSH host apply(): mock skills + webServer + llm, drive /style.css and /analyze
function fakeRes() {
  const chunks = []
  return {
    status: 0,
    headers: {},
    ended: false,
    writeHead(code, headers) { this.status = code; this.headers = headers || {} },
    write(chunk) { chunks.push(Buffer.from(chunk)); return true },
    end(chunk) { if (chunk) chunks.push(Buffer.from(chunk)); this.ended = true },
    text() { return Buffer.concat(chunks).toString('utf8') },
  }
}

const routes = new Map()
const registrations = []
let capturedOptions = null

// Minimal sample fragment mimicking model output with vocabulary marking + word list
const sampleFragment =
  '<h2>文章 1<span class="en">雨林与儿童认知</span></h2>' +
  '<div class="para"><p class="en"><mark>Children <u class="v">harbor</u> misconceptions</mark><sup class="no">①</sup> <u class="v">In the face of</u> media coverage.</p>' +
  '<p class="zh">面对媒体报道，孩子们抱有误解。</p></div>' +
  '<h3 class="blk">雅思重点词汇<span class="n">共 2 条</span></h3>' +
  '<h4 class="vgrp">一、核心学术动词</h4>' +
  '<table class="vt"><colgroup><col class="c-idx"><col class="c-w"><col class="c-m"><col></colgroup>' +
  '<tr><th>#</th><th>词汇</th><th>词性与中文释义</th><th>常见搭配</th></tr>' +
  '<tr class="vrow"><td class="idx">1</td><td class="w">harbor</td><td class="m">v. 怀有（想法、疑虑）</td>' +
  '<td class="c">harbor misconceptions about… 对……抱有误解；harbor doubts 心存疑虑</td></tr></table>'

const hostCtx = {
  skills: {
    register(entry) { registrations.push(entry); return () => {} },
  },
  effect(fn) { fn(); return () => {} },
  get(name) {
    if (name === 'llm') {
      return {
        stream(options) {
          capturedOptions = options
          const chunks = [sampleFragment.slice(0, 40), sampleFragment.slice(40)]
          return Readable.from((async function* () {
            for (const text of chunks) yield { type: 'text-delta', text }
            yield { type: 'finish', reason: { kind: 'stop' } }
          })())
        },
        async resolveModelInfo() { return { inputModalities: ['text'] } },
      }
    }
    if (name === 'agentDefaultModel') {
      return { currentSelection: () => ({ provider: 'test', model: 'stub' }) }
    }
    return undefined
  },
  inject(names, cb) {
    // Only exercise the webServer injection; leave other injections idle.
    if (Array.isArray(names) && names.includes('webServer')) {
      cb({ webServer: { register({ path, handler }) { routes.set(path, handler); return () => {} } } })
    }
  },
}

const mod = await import(pathToFileURL(join(root, 'dsh-plugin', 'index.js')).href)
mod.apply(hostCtx)

assert.ok(registrations.length >= 1, 'skill must be registered into ctx.skills')
assert.ok(registrations[0].content.includes('雅思重点词汇'), 'registered skill body must contain vocabulary rules')
assert.ok(registrations[0].resourceBase.path.includes('english-reading-analysis'), 'skill resourceBase must point to skillDir')

// style.css must include u.v and table.vt (shared by shadow DOM, saved HTML and PDF)
{
  const res = fakeRes()
  await routes.get('/x-english-reading/style.css')({ method: 'GET', headers: { host: '127.0.0.1' } }, res)
  assert.equal(res.status, 200)
  assert.ok(res.text().includes('u.v{') && res.text().includes('table.vt{'), '/style.css must serve vocabulary CSS')
}

// /analyze must send the vocabulary contract to the model and stream vocabulary HTML back
{
  const body = JSON.stringify({ text: 'Children harbor misconceptions about rainforests. In the face of media coverage, children form ideas. '.repeat(3) })
  const req = Readable.from([Buffer.from(body)])
  req.method = 'POST'
  req.headers = { host: '127.0.0.1', 'content-type': 'application/json' }
  const res = fakeRes()
  await routes.get('/x-english-reading/analyze')(req, res)
  assert.ok(res.ended, '/analyze response must end')
  assert.equal(res.status, 200, `/analyze status: ${res.status} body=${res.text().slice(0, 200)}`)
  assert.ok(capturedOptions, 'llm.stream must be called')
  assert.ok(capturedOptions.system.includes('雅思重点词汇与单词表细则'), 'system prompt must embed vocabulary.md section')
  assert.ok(capturedOptions.system.includes('table.vt') && capturedOptions.system.includes('td.c'), 'HTML_CONTRACT must specify table.vt cells')
  assert.ok(capturedOptions.system.includes('完整保留'), 'prompt must stress keeping the word list')

  const events = res.text().trim().split('\n\n').map((line) => JSON.parse(line.replace(/^data:\s*/, '')))
  assert.ok(events.at(-1).done === true, 'last SSE event must be done:true')
  const streamed = events.filter((e) => e.delta).map((e) => e.delta).join('')
  assert.ok(streamed.includes('<u class="v">harbor</u>'), 'streamed fragment must carry <u class="v">')
  assert.ok(streamed.includes('class="vrow"') && streamed.includes('harbor misconceptions'), 'streamed fragment must carry the full word list')
}

// client.js documentFor(): saved HTML must keep u.v and the vocabulary table
{
  const clientSrc = read('dsh-plugin/client.js')
  // documentFor is a pure string helper; extract and execute it with its escapeHtml helper.
  const start = clientSrc.indexOf('function documentFor(')
  assert.ok(start > 0, 'client.js documentFor not found')
  const openBrace = clientSrc.indexOf('{', start)
  let depth = 0
  let end = -1
  for (let i = openBrace; i < clientSrc.length; i++) {
    if (clientSrc[i] === '{') depth++
    else if (clientSrc[i] === '}') { depth--; if (depth === 0) { end = i + 1; break } }
  }
  assert.ok(end > openBrace, 'documentFor closing brace not found')
  const snippet = clientSrc.slice(start, end)
  const documentFor = new Function(
    'sanitize',
    'topicOf',
    'escapeHtml',
    `return (${snippet})`,
  )(
    (s) => s,
    () => '雨林与儿童认知',
    (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
  )
  const doc = documentFor(sampleFragment, css)
  assert.ok(doc.startsWith('<!doctype html>') && doc.includes('u.v{'), 'saved document must include template CSS')
  assert.ok(doc.includes('<u class="v">harbor</u>'), 'saved document must preserve inline vocabulary underline')
  assert.ok(doc.includes('class="vrow"'), 'saved document must preserve the vocabulary table rows')
}

// Host must never reference undefined singular PYTHON (original bug: PYTHONS was defined)
{
  const hostSrc = read('dsh-plugin/index.js')
  assert.ok(!/(?:spawn|runCapture)\(\s*PYTHON\s*,/.test(hostSrc), 'index.js must not call spawn/runCapture with undefined PYTHON; use resolvePython()')
  assert.ok(hostSrc.includes('const resolvePython ='), 'resolvePython helper missing')
}

console.log('✓ IELTS vocabulary marking, word list, prompt contract, and save path checks passed')
