# 参与贡献 · Contributing

## 修改题库

每个章节对应 `docs/data/chapter-N.js` 中的一个对象，包含 `lessons` 和 `questions` 两个数组。新增内容请追加到对应数组末尾。现有进度根据章节号与数组下标识别题目，调整顺序会影响旧备份。

- `lessons` 每项包含 `title`、段落数组 `text`、示例 `example` 和提示 `tip`，可选 `code` 和 `pseudo`。
- `questions` 每项都要有 `type`、`l`、`q`、`a` 和 `why`。其中 `l` 为本章知识点的下标，从 0 开始。可用 `featured: true` 标为重点。
- 选择题写明四个选项，答案下标从 0 开始。填空题列出所有接受的答案字符串。判断题用布尔值。代码题需要 C 参考解、伪代码和四项能独立判断的评分点。
- 录入纯文本，注明下标、边界和遍历顺序。请提交原创或有权公开的内容，勿附课件原件、个人信息和进度备份。

## Editing the bank

Each `docs/data/chapter-N.js` contains a `lessons` array and a `questions` array. Append entries to preserve the chapter and array indices used by existing backups. The `l` field is the zero-based lesson index within the chapter. Set `featured: true` to include a question in the focused collection.

| Type | Answer field `a` | Extra fields |
| --- | --- | --- |
| `choice` | Zero-based index | `opts` with four options |
| `blank` | Array of accepted strings | Include reasonable variants |
| `judge` | Boolean | Explain the reasoning in `why` |
| `code` | C reference implementation | `pseudo` and four independent `checks` |

Example of a new question object for a lesson about sequential storage

```js
{
  type: 'blank',
  l: 1,
  q: '数组 a 的起始下标为 0。第 6 个元素的下标为 ____。',
  a: ['5', '五'],
  why: '位序从 1 开始，数组下标从 0 开始，因此用 6 减 1。'
}
```

## 提交前 · Before submitting

1. 运行 `node --test`。如有新增题目，同步更新测试数量与两份 README。Run the test suite and update documented counts in both READMEs when the bank changes.
2. 打开 `docs/index.html`，在目标章节作答、查看解析，再刷新检查恢复情况。Open the site, try the changed question, check its explanation and reload to check persistence.
3. 报错时注明章节、题干、预期结果和推导过程。For a correction, include the chapter, prompt, expected answer and reasoning. Share only content you have permission to publish. Never attach private progress backups or source slides.
