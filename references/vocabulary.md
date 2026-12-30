# 雅思重点词汇与单词表细则

本文件在翻译任何文章时随 `SKILL.md` 第五节一起执行：**原文用青绿色下划线标重点词，同时保留完整的独立单词表（词目 + 释义 + 常见搭配）**。两件事缺一不可。

## 1. 硬性原则

1. **保留单词表**：每篇文章都要有「雅思重点词汇」小节，放在本篇题目/对错分析（若有）之后、长难句拆解之前；若原文有笔误，勘误表（`<table class="et">`）紧挨单词表前面。
2. **不得省略或合并掉单词表**：不能只给原文下划线而不列表，也不能用一行「词汇见原文标注」替代。多篇文章时每篇各留自己的单词表，不要把不同文章的词混进一张不分篇的表。
3. **随文档持久化**：单词表是正文 HTML 的一部分，导出 PDF、存入 `history`、收藏到 `favorites` 时自动一并保存，不要依赖脚本事后注入。
4. **只用模板已有的 class**：输出片段里不要写 `<style>`，样式由 `assets/template.html` 统一提供。

## 2. 选词标准与数量

| 分组（`<h4 class="vgrp">`） | 选什么 | 例子 |
|---|---|---|
| 一、核心学术动词 | 雅思阅读/写作高频学术动词，及物/不及物用法值得记的 | `confront`、`harbor`、`incorporate`、`displace`、`refine`、`predominate` |
| 二、核心名词与形容词 | 学术名词、评价性形容词、含考点**熟词僻义**的词 | `misconception`、`framework`、`robust`、`intrinsic`、`appreciate`（意识到）、`volunteer`（主动提出） |
| 三、主题词与高频短语搭配 | 本篇话题核心词、高频动词短语、衔接介词短语 | `habitat`、`conservation`、`acid rain`、`contribute to`、`in the face of`、`be responsible for` |

- **数量**：约 150–250 词的短文选 20–30 条；400–600 词选 30–45 条；800 词以上的长篇选 40–60 条。短段落材料（只有一小段）可少于 20 条，有几条收几条，宁缺毋滥。
- **不凑数**：不选 `the`、`people`、`good`、`very` 这类基础词；但基础词构成的高频固定搭配（如 `be consistent with`、`in other words`）可以收进第三组。
- **去重**：同一词目的不同变形（`incorporated` / `incorporating`）只在单词表占一行，词目写原形；原文里几处变形都可以分别加 `<u class="v">`。

## 3. 原文标注规则（`<u class="v">`）

1. **位置**：只出现在本篇 `<p class="en">` 的英文原文文本里。绝不放进 `<p class="zh">`、题目 `.q`、长难句 `.src` 或单词表单元格内（`td.w` 本身已用青绿加粗样式）。
2. **保留原词形与大小写**：原文是 `absorbing` 就写 `<u class="v">absorbing</u>`，原文句首是 `In the face of` 就写 `<u class="v">In the face of</u>`，不改写词形、不替作者纠错。词目（原形）放在单词表的「词汇」列，二者不必字面相同，但 learner 能一眼看出对应关系（在 `td.m` 释义里也可顺带注明文中形式）。
3. **先长短语、后单词，绝不重叠嵌套**：
   - 对 ✅ `<u class="v">contribute to</u> global warming`（短语整体一行，不重复包 `contribute`）
   - 错 ❌ `<u class="v"><u class="v">contribute</u> to</u>`（嵌套 `<u>` 会产生双层下划线，且无法对应条目）
   - 错 ❌ `<u class="v">be consistent with</u>` 与 `<u class="v">consistent with</u>` 在同一处各标一次（同一处只标一次；选词时把近义短语归并到一条目）
4. **与长难句 `<mark>` 共存**：重点词落在长难句里时，`<u class="v">` 嵌在 `<mark>` **里面**：
   `<mark>Acid rain <u class="v">is responsible for</u> rainforest destruction</mark><sup class="no">①</sup>`
   注意先闭合 `</u>` 再闭合 `</mark>`，`<u class="v">` 不要跨 `<mark>` 边界（若一个固定短语恰好一半在 mark 内一半在外，则优先保证 HTML 合法，拆开标注或只标 mark 内的完整部分并在单词表搭配列给出完整短语）。
5. **程序生成时的顺序（若写脚本拼装 HTML）**：先替换 `<mark>` + `<sup>`，再把 HTML 按标签切分，只在非标签且非 `<sup>` 内的文本片段里替换词汇正则；词汇按字符串长度降序排列，保证长短语优先匹配。

## 4. 单词表 HTML 规范

每篇单词表 = 一个 `h3.blk` + 2–3 组「`h4.vgrp` + `table.vt`」。`<colgroup>` 和 `<thead>` 表头行必须保留（`<thead>` 让跨页时自动重复表头，且不要给普通 `<tr>` 写 `display:table-header-group`，那会让 Chromium 列宽错乱；`table.vt` 也不要给整张表设 `break-inside:avoid`），序号 `.idx` 在本篇内从 1 连续编号：

```html
<h3 class="blk">雅思重点词汇<span class="n">共 2 条 ｜ 青绿下划线对应原文</span></h3>

<h4 class="vgrp">一、核心学术动词</h4>
<table class="vt">
  <colgroup><col class="c-idx"><col class="c-w"><col class="c-m"><col></colgroup>
  <thead><tr class="vhead"><th>#</th><th>词汇</th><th>词性与中文释义</th><th>常见搭配</th></tr></thead>
  <tbody>
  <tr class="vrow">
    <td class="idx">1</td>
    <td class="w">confront</td>
    <td class="m">v. 使面对；使遭遇（被动 be confronted with = 面临）</td>
    <td class="c">be confronted with statements 面对种种说法；confront a challenge 直面挑战</td>
  </tr>
  </tbody>
</table>

<h4 class="vgrp">三、主题词与高频短语搭配</h4>
<table class="vt">
  <colgroup><col class="c-idx"><col class="c-w"><col class="c-m"><col></colgroup>
  <thead><tr class="vhead"><th>#</th><th>词汇</th><th>词性与中文释义</th><th>常见搭配</th></tr></thead>
  <tbody>
  <tr class="vrow">
    <td class="idx">2</td>
    <td class="w">be responsible for</td>
    <td class="m">短语 对……负责；是造成……的原因（be 随主语变形）</td>
    <td class="c">acid rain is responsible for destruction 酸雨是破坏的元凶；be responsible for one's actions 对自己的行为负责</td>
  </tr>
  </tbody>
</table>
```

字段写法：
- `td.w`：词目原形或固定短语（不加 `<u>`）。
- `td.m`：词性缩写（`v.` / `n.` / `adj.` / `adv.` / `短语`）+ 中文释义；熟词僻义和文中具体含义用括号点明（如 `appreciate` 注明「文中取“意识到”义，非“感谢”」）。
- `td.c`：2–3 个搭配，每个搭配后紧跟中文释义，搭配之间用中文分号 `；` 隔开；优先把**文中出现的搭配**放在第一位，再补 1–2 个雅思常见同义表达。

### 勘误表（可选，有笔误才输出）

```html
<h3 class="blk">原文笔误与数据说明<span class="n">照录原文，便于对照</span></h3>
<table class="et">
  <colgroup><col class="c-o"><col class="c-c"><col></colgroup>
  <tr><th>原文写法</th><th>应为／建议</th><th>说明</th></tr>
  <tr><td><code>rat of loss</code></td><td>rate of loss</td><td>第 1 段：rat 系 rate 漏字母之笔误，rate of loss 指流失速度</td></tr>
  </tbody>
</table>
```

## 5. 交付前自检（可运行片段）

把生成的完整 HTML 存成 `out.html` 后运行，确认「表里有、原文有、不嵌套」：

```bash
python3 - <<'PY'
import re
s = open('out.html', encoding='utf-8').read()
assert '<u class="v"><u class="v">' not in s, 'u.v nested'
en = '\n'.join(re.findall(r'<p class="en">(.*?)</p>', s, re.S))
plain_en = re.sub(r'<[^>]+>', '', en).lower()
marked = [m.lower() for m in re.findall(r'<u class="v">(.*?)</u>', en)]
print('u.v spans:', len(marked), 'word rows:', s.count('class="vrow"'))
assert s.count('class="vrow"') > 0, 'missing word list'
for w in re.findall(r'<td class="w">(.*?)</td>', s):
    head = re.sub(r'<[^>]+>', '', w).strip().lower()
    # 词目本身或其主要实词应出现在原文标注或原文中
    base = head.split()[0]
    assert head in marked or base in plain_en, f'word row not found in passage: {w}'
print('vocab check OK')
PY
```
