<p align="center">
  <img src="docs/assets/hero.svg" width="380" alt="An open book with a binary tree, stack and code symbol">
</p>

<h1 align="center">StructLab · Data Structures &amp; Algorithms</h1>

<p align="center"><a href="README.md">中文</a> · <strong>English</strong> · <a href="CONTRIBUTING.md">Contribute</a></p>

StructLab is a study app for students taking a data structures course. Watch an insertion unfold one move at a time, try a few questions, and use a timed mock exam to decide what to revisit. The app works offline and requires no account.

**7 chapters · 64 topics · 13 interactive walkthroughs · 240 questions**

The interface, lessons and explanations are in Simplified Chinese. The project documentation is available in Chinese and English.

## Get started

1. Choose **Code → Download ZIP** on GitHub, then extract the archive.
2. Open [`docs/index.html`](docs/index.html) in a modern browser. Keep its sibling folders together.
3. Choose **开始复习** to start with the first topic, or press `/` to search for a term such as KMP, DFS or AVL.

For a short example, open **顺序表的插入** in Chapter 2. Select **下一步** to see how the list makes room for 25 at position 3. Try the accompanying questions under **随堂练习**. Missed questions appear in **错题本** until you answer them correctly.

## Topics

| Chapter | Examples | Questions |
| --- | --- | ---: |
| Introduction | Data representation, abstract data types, complexity | 25 |
| Linear lists | Arrays, linked lists, pointer operations, Josephus problem | 30 |
| Stacks and queues | Shared stacks, circular queues, recursion, expression evaluation | 36 |
| Strings, arrays and generalized lists | BF, KMP, matrix compression, head and tail | 33 |
| Trees and binary trees | Traversal, threading, Huffman coding, disjoint sets | 37 |
| Graphs | DFS, BFS, spanning trees, shortest paths, critical paths | 45 |
| Searching | Binary search, balanced trees, B-trees, hash tables | 34 |

## Practice and assessment

Filter questions by topic, format, bookmarks or prior attempts. A focused collection highlights 97 questions. Mock exams draw from either Chapters 1–5 or all seven chapters and run for 60, 90 or 120 minutes. The timer keeps running while you are away. An expired attempt is submitted when you return.

| Format | Bank | Per exam | Points |
| --- | ---: | ---: | ---: |
| Multiple choice | 77 | 10 × 3 | 30 |
| Fill in the blank | 64 | 5 × 4 | 20 |
| True or false | 57 | 5 × 2 | 10 |
| Coding | 42 | 2 × 20 | 40 |
| **Total** | **240** | **22** | **100** |

Objective answers are checked automatically. Fill-in questions accept predefined variants, so check the explanation if an equivalent answer is marked wrong. Coding questions include pseudocode, a C reference solution and a four-part rubric for self-assessment. The app does not compile or execute submissions. The exam format is designed for self-study.

## Privacy and backups

The app stores answers, bookmarks, progress and preferences in browser `localStorage`. It does not send your answers to a server. Browser profiles, hosted sites and local files may use separate storage. Use the information button beside **学习进度** on the home page to export or import a JSON backup. Keep backups private because they contain your answers.

## Development and deployment

The site uses plain HTML, CSS and JavaScript with no runtime dependencies. Use Node.js 22 or later in the repository root to run the checks or create a portable copy.

```sh
node --test
node scripts/bundle.mjs
```

The optional second command produces `dist/StructLab.html`. To deploy the multi-file version, push to `main`, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/docs`, and save. See [GitHub's publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

- [docs/data](docs/data) contains one lesson and question bank file per chapter.
- [docs/js](docs/js) contains the views, walkthroughs, scoring and progress logic.
- [docs/assets](docs/assets) contains the stylesheet and SVG illustration.
- [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add questions or report an issue.

## License and materials

The original software and accompanying documentation use the [MIT License](LICENSE). Lessons and questions were prepared from course topics and study exercises. Original slides, assignment scans and personal notes are excluded. Rights in third-party materials remain with their respective owners and are outside the MIT grant.
