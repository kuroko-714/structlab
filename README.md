<p align="center">
  <img src="docs/assets/hero.svg" width="380" alt="一本翻开的书与二叉树、栈和代码符号">
</p>

<h1 align="center">StructLab · 数据结构与算法</h1>

<p align="center"><strong>中文</strong> · <a href="README.en.md">English</a> · <a href="CONTRIBUTING.md">参与贡献</a></p>

StructLab 是一个面向大学生的数据结构复习网站。你可以逐步观察一次顺序表插入，随手做几道配套题，再用一套限时模拟卷找出需要回看的知识点。网站可以离线使用，无需登录。

**7 章 · 64 个知识点 · 13 个交互演示 · 240 道练习题**

StructLab is a Chinese-language study app for data structures and algorithms. Step through algorithms, practice with 240 questions, and review mistakes after a timed mock exam. It works offline and keeps progress in your browser.

## 开始使用

1. 在 GitHub 点击 **Code → Download ZIP**，解压整个项目。
2. 用浏览器打开 [`docs/index.html`](docs/index.html)。请保留同目录中的资源、代码和题库文件夹。
3. 点击「开始复习」从绪论开始，或按 `/` 搜索「顺序表」「KMP」「哈夫曼」等关键词。

想体验一次完整的复习流程，可以打开第二章的「顺序表的插入」。用「下一步」观察如何将 25 插到第 3 位，再点击「随堂练习」。如果答错了，去「错题本」重做，答对后题目会自动移出。

## 学什么

| 章节 | 重点 | 题量 |
| --- | --- | ---: |
| 绪论 | 逻辑与存储结构、抽象数据类型、复杂度 | 25 |
| 线性表 | 顺序表、链表、指针操作、约瑟夫问题 | 30 |
| 栈和队列 | 共享栈、循环队列、递归、表达式求值 | 36 |
| 串、数组和广义表 | BF、KMP、矩阵压缩、表头与表尾 | 33 |
| 树和二叉树 | 遍历、线索化、哈夫曼编码、并查集 | 37 |
| 图 | DFS、BFS、生成树、最短路、关键路径 | 45 |
| 查找 | 折半查找、平衡树、B 树、散列表 | 34 |

## 练习与模拟

- **专项练习**可按章节、题型、收藏或未练题目组题。重点题集收录其中 97 道题。
- **限时模拟**可选择前五章或全部七章，时长为 60、90 或 120 分钟。离开页面后时间继续计算，逾时返回会自动交卷。
- **代码自评**提供 C 语言参考实现、伪代码和四项评分标准。网站不会编译或运行提交的代码。填空题按预设答案比对，等价写法可能需要人工核对。

| 题型 | 题库 | 每套模拟卷 | 分值 |
| --- | ---: | ---: | ---: |
| 选择题 | 77 | 10 × 3 分 | 30 |
| 填空题 | 64 | 5 × 4 分 | 20 |
| 判断题 | 57 | 5 × 2 分 | 10 |
| 代码题 | 42 | 2 × 20 分 | 40 |
| **合计** | **240** | **22 题** | **100** |

这是一套自测设置。题目、题量和评分规则不代表任何学校的正式考试。

## 隐私与备份

应用把学习进度、答题记录、收藏和主题保存在浏览器的 `localStorage` 中。应用不上传答题内容。不同浏览器、网址和本地文件的存储可能相互独立。在换设备或清理浏览器数据前，点击首页「学习进度」旁的信息按钮导出 JSON 备份，之后可在同一位置导入。备份包含自己的答案，请勿提交到公开仓库。

## 开发与发布

网页使用原生 HTML、CSS 和 JavaScript，运行时无第三方依赖。开发者可在仓库根目录使用 Node.js 22 或更新版本执行以下命令。

```sh
node --test
node scripts/bundle.mjs
```

第一条命令检查题库、页面渲染、组卷、判分及进度恢复。第二条命令可选，会生成便于单独携带的 `dist/StructLab.html`。

要部署到 GitHub Pages，请将代码推送到 `main`，在 **Settings → Pages** 中选择 **Deploy from a branch**，设置 `main` 和 `/docs`，然后保存。具体选项见 [GitHub Pages 发布目录指南](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

- [docs/data](docs/data) 包含按章节拆分的讲解、习题和参考答案。
- [docs/js](docs/js) 包含练习、模拟、交互演示和进度管理逻辑。
- [docs/assets](docs/assets) 包含样式和矢量插图。
- [CONTRIBUTING.md](CONTRIBUTING.md) 说明如何新增习题和报告错误。

## 许可和内容来源

项目原创软件和配套文档采用 [MIT 许可](LICENSE)。学习内容根据课程主题与练习整理，仓库不包含原始课件、作业扫描件或个人笔记。第三方材料的权利归各自权利人，MIT 许可不授予第三方材料的使用权。
