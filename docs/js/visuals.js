'use strict';
// Diagrams and step-by-step algorithm walkthroughs.

const diagrams = {
  tree: {
    caption: '二叉树 · 左、右分支分别表示左、右孩子',
    pos: {
      A: [200, 22],
      B: [108, 80],
      C: [290, 80],
      D: [52, 138],
      E: [169, 138],
      F: [240, 138],
      G: [126, 196],
      H: [207, 196],
    },
    links: 'AB AC BD BE CF EG EH',
  },
  g1: {
    caption: 'G₁ · 无向图',
    pos: { A: [190, 24], B: [91, 79], C: [295, 79], D: [91, 156], E: [220, 135], F: [183, 204] },
    links: 'AB AC BD BE CE DE DF EF',
  },
  g2: {
    caption: 'G₂ · 无向图',
    pos: { A: [190, 24], B: [91, 88], C: [295, 88], D: [51, 168], E: [158, 168], F: [295, 168] },
    links: 'AB AC BD BE CF DE EF',
  },
  g4: {
    caption: 'G₄ · 边上的数字为权值',
    pos: { A: [30, 112], B: [130, 29], C: [140, 188], D: [255, 29], E: [348, 112], F: [270, 188] },
    links: 'AB4 AC2 BC1 BD5 CD8 CE10 CF7 DE2 DF6 EF3',
  },
  dij: {
    caption: '有向网 · 从 A 出发',
    pos: { A: [39, 109], B: [140, 32], C: [140, 178], D: [320, 32], E: [320, 178] },
    links: 'AB10 AC3 BD2 CB4 CD8 CE2 DE7',
    dir: true,
  },
  aoe: {
    caption: 'AOE 网 · 边上的数字为活动持续时间',
    pos: { 1: [30, 110], 2: [133, 32], 3: [133, 188], 4: [254, 32], 5: [254, 188], 6: [350, 110] },
    links: '122 1315 324 2410 2519 3511 466 565',
    dir: true,
  },
  bst: {
    caption: '二叉排序树 · 依次插入 12、7、17、11、16、2、13、9、21、4',
    pos: {
      12: [190, 22],
      7: [100, 80],
      17: [280, 80],
      2: [40, 138],
      11: [155, 138],
      16: [230, 138],
      21: [332, 138],
      4: [76, 196],
      9: [116, 196],
      13: [190, 196],
    },
    links: '12-7 12-17 7-2 7-11 17-16 17-21 2-4 11-9 16-13',
  },
};
function plot(which, selected = [], active = '') {
  const d = diagrams[which];
  if (!d) return '';
  let parts = d.links
    .split(' ')
    .map((edge) => {
      let [a, b] = which === 'bst' ? edge.split('-') : edge,
        weight = which === 'bst' ? '' : edge.slice(2),
        [x, y] = d.pos[a],
        [u, v] = d.pos[b];
      let r = Math.hypot(u - x, v - y),
        dx = (u - x) / r,
        dy = (v - y) / r;
      let tip = d.dir
        ? `<path d="M-8 -5 0 0 -8 5Z" transform="translate(${u - dx * 19} ${v - dy * 19}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})" fill="currentColor"/>`
        : '';
      return (
        `<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="currentColor" stroke-width="1.8"/>${tip}` +
        (weight
          ? `<text x="${(x + u) / 2}" y="${(y + v) / 2 + 5}" stroke="var(--card)" stroke-width="7" paint-order="stroke" fill="var(--fg)">${weight}</text>`
          : '')
      );
    })
    .join('');
  for (const [n, [x, y]] of Object.entries(d.pos)) {
    let lit = n === active,
      used = selected.includes(n);
    parts += `<circle cx="${x}" cy="${y}" r="17" fill="${lit ? '#594def' : used ? 'var(--mint)' : 'var(--tint)'}" stroke="${used ? 'var(--green)' : 'var(--primary)'}" stroke-width="1.5"/><text x="${x}" y="${y + 5}" fill="${lit ? 'white' : used ? 'var(--green)' : 'var(--primary)'}">${n}</text>`;
  }
  return `<figure class="plot"><svg viewBox="0 0 380 228" role="img" aria-label="${d.caption}" text-anchor="middle" font-size="16" font-weight="600">${parts}</svg><figcaption>${d.caption}</figcaption></figure>`;
}
function diagramFor(q) {
  const key = q.q.startsWith('A 的左右孩子')
    ? 'tree'
    : q.q.includes('无向图 G1')
      ? 'g1'
      : q.q.includes('无向图 G2')
        ? 'g2'
        : q.q.includes('无向网 G4')
          ? 'g4'
          : q.q.startsWith('有向弧及权值为 A')
            ? 'dij'
            : q.q.startsWith('AOE 网活动及持续时间为')
              ? 'aoe'
              : '';
  return plot(key);
}
function stepPlot(id) {
  const seq = { '5-3': 'DBGEHAFC', '6-2': 'ABDECF', '6-3': 'ABCDEF' }[id];
  if (!seq) return '';
  return plot(id === '5-3' ? 'tree' : 'g1', seq.slice(0, frame).split(''), seq[frame]);
}

const demos = {
  '1-4': [
    '内层循环 j 从 i 到 4',
    [
      ['1 2 3 4', [0, 1, 2, 3], 'i = 1 时，j 依次为 1、2、3、4。执行 4 次。'],
      ['1 2 3 4', [1, 2, 3], 'i = 2，j 从 2 重新开始。累计 4 + 3 = 7 次。'],
      ['1 2 3 4', [2, 3], 'i = 3，j 仍从 3 开始。累计 7 + 2 = 9 次。'],
      ['1 2 3 4', [3], 'i = 4，只剩 j = 4。总计 10 次。'],
    ],
  ],
  '1-5': [
    'i = 1，while (i < 8) i *= 2',
    [
      '1 < 8，进入循环。',
      '第 1 次翻倍，2 < 8。',
      '第 2 次翻倍，4 < 8。',
      '第 3 次翻倍，8 < 8 不成立，循环结束。',
    ].map((s, i) => ['1 2 4 8', [i], s]),
  ],
  '2-2': [
    '在第 3 位插入 25',
    [
      ['10 20 30 40 ·', [2], '位序 pos = 3，下标为 2。先给新元素腾位置。'],
      ['10 20 30 40 40', [4], 'j = 3，先把 40 复制到 data[4]。'],
      ['10 20 30 30 40', [3], 'j = 2，再将 30 复制到 data[3]。'],
      ['10 20 25 30 40', [2], '写入 data[pos−1] = 25，最后 length 加 1。'],
    ],
  ],
  '2-3': [
    '删除所有值为 5 的元素',
    [
      ['2 5 3 5 7 5 9', [0], '读指针逐个扫描，写指针只在保留元素时推进。保留 2。'],
      ['2 3 3 5 7 5 9', [1], '跳过 5，读到 3，将它写到下标 1。'],
      ['2 3 7 5 7 5 9', [2], '下一个保留值是 7，写到下标 2。'],
      ['2 3 7 9 · · ·', [3], '9 写到下标 3，表长改为 4。后面的位置已不属于有效区间。'],
    ],
  ],
  '2-6': [
    '8 人围圈，每数到 3 出列',
    [3, 6, 1, 5, 2, 8, 4, 7].map((v, i, a) => [
      a.slice(0, i + 1).join(' '),
      [i],
      i === 7
        ? '最后剩下 7 号。图中为完整的出列顺序。'
        : '第 ' + (i + 1) + ' 位出列的是 ' + v + ' 号。从其后继重新报 1。',
    ]),
  ],
  '4-3': [
    '在 aaaaa 中寻找 aa',
    Array.from({ length: 4 }, (_, i) => [
      'a a a a a',
      [i, i + 1],
      '匹配的起始位序为 ' +
        (i + 1) +
        '。' +
        (i === 3 ? '一共匹配 4 次。' : '保留末尾已匹配的 a，下次起点只前进一位。'),
    ]),
  ],
};
demos['6-2'] = [
  'G₁ 的 DFS · 边 AB、AC、BD、BE、CE、DE、DF、EF',
  Array.from('ABDECF', (v, i) => [
    'A B D E C F',
    [i],
    [
      '从 A 出发，按字母升序考察邻点，先访问 B。',
      'B 的未访问邻点为 D、E，优先选择 D。',
      '访问 D，先沿 D 到 E。',
      'E 的未访问邻点有 C、F。按字母序先走 C。',
      'C 的邻点 A、E 都已访问，退回 E。',
      '接着访问 F，所有顶点均已访问。',
    ][i],
  ]),
];
demos['6-3'] = [
  'G₁ 的 BFS · 边 AB、AC、BD、BE、CE、DE、DF、EF',
  [
    ['A', [0], 'A 入队，按字母顺序考察邻点。下方每一步展示当前队列。'],
    ['B C', [0, 1], 'A 出队，B、C 入队。'],
    ['C D E', [1, 2], 'B 出队，D、E 入队。'],
    ['D E', [], 'C 出队。E 已经入队，不重复加入。'],
    ['E F', [1], 'D 出队，F 入队。'],
    ['F', [], 'E 出队，最后处理 F。访问序列为 A B C D E F。'],
  ],
];
let frame = 0;
function demo(lid) {
  const d = demos[lid];
  if (!d) return '';
  if (!d[1][frame]) frame = 0;
  const [name, steps] = d,
    [cells, active, desc] = steps[frame];
  return `<section class="demo"><div class="line"><b>${h(name)}</b><small>${frame + 1} / ${steps.length}</small></div>
 ${stepPlot(lid)}<div class="cells">${cells
   .split(' ')
   .map((s, i) => `<span class="${active.includes(i) ? 'on' : ''}">${s}</span>`)
   .join('')}</div><p>${desc}</p>
 <div class="actions">${btn('step:-1', '上一步', 'outline', frame ? '' : 'disabled')}${btn('step:' + (frame === steps.length - 1 ? 0 : 1), frame === steps.length - 1 ? '重新演示' : '下一步', 'soft')}</div></section>`;
}
demos['3-0'] = [
  '顺序压入 1、2、3，再出栈',
  [
    ['1', [0], '压入 1。右端表示栈顶。'],
    ['1 2', [1], '压入 2。'],
    ['1 2 3', [2], '压入 3。'],
    ['1 2', [1], '3 先出栈，2 成为新的栈顶。'],
    ['1', [0], '接着弹出 2。'],
    ['空栈', [], '弹出 1。完整出栈序列为 3、2、1。'],
  ],
];
demos['3-5'] = [
  '循环队列 · 容量 5，预留一格',
  [
    ['· · A B ·', [2, 3], 'front = 2，rear = 4。队列中有 A、B 两项。'],
    ['· · A B C', [4], 'C 入队，rear = (4 + 1) % 5 = 0。'],
    ['D · A B C', [0], 'D 入队，rear = 1。再前进一步就与 front 相等，队满。'],
    ['D · · B C', [3], 'A 出队，front 移到 3。现在队列依次为 B、C、D。'],
  ],
];
demos['5-3'] = [
  '中序遍历 · A(B(D,E(G,H)),C(F,∅))',
  Array.from('DBGEHAFC', (v, i) => [
    'D B G E H A F C',
    [i],
    [
      '沿左子树走到底，先访问 D。',
      '回到 B，处理根 B。',
      '转到 B 的右子树，先访问 E 的左孩子 G。',
      '回到 E。',
      '访问 E 的右孩子 H，B 子树处理完毕。',
      '回到整棵树的根 A。',
      '进入右子树，先找 C 的左孩子 F。',
      '最后访问 C，右孩子为空，遍历完成。',
    ][i],
  ]),
];
demos['5-8'] = [
  '哈夫曼树 · 每次合并最小的两个权值',
  [
    ['5 9 12 13 16 45', [0, 1], '5 + 9 = 14，合并后重新排序。'],
    ['12 13 14 16 45', [0, 1], '12 + 13 = 25。'],
    ['14 16 25 45', [0, 1], '14 + 16 = 30。'],
    ['25 30 45', [0, 1], '25 + 30 = 55。'],
    ['45 55', [0, 1], '45 + 55 = 100。所有合并代价之和为 14 + 25 + 30 + 55 + 100 = 224，即 WPL。'],
  ],
];
const binary = topics.find((t) => t.c === 7 && t.title.includes('折半'));
if (binary)
  demos[binary.id] = [
    '折半查找 54 · 中点向下取整',
    [5, 8, 6, 7].map((x, i) => [
      '3 4 5 7 24 30 42 54 63 72 87 95',
      [x],
      [
        '首次比较 30，向右半区查找。',
        '63 比 54 大，缩小右边界。',
        '42 比 54 小，左边界右移。',
        '第 4 次比较，命中 54。',
      ][i],
    ]),
  ];
