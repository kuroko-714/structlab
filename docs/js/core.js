'use strict';
// Shared catalog, progress, layout helpers and home view.

const $ = (s) => document.querySelector(s),
  root = $('#app'),
  modal = $('#modal'),
  bank = window.DS;
const icons = {
  home: 'M3 10 12 3 21 10V20Q21 21 20 21H15V14H9V21H4Q3 21 3 20Z',
  book: 'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
  pen: 'M20 13V19Q20 21 18 21H5Q3 21 3 19V6Q3 4 5 4H11M17 3Q19 1 21 3T21 7L12 16 8 17 9 13ZM16 5 19 8',
  exam: 'M9 5H6Q4 5 4 7V20Q4 22 6 22H18Q20 22 20 20V7Q20 5 18 5H15M9 3H15V7H9ZM8 12H16M8 16H13',
  note: 'M5 4Q5 3 7 3H17Q19 3 19 5V21L12 17 5 21ZM9 8H15M9 11H13',
  search: 'M18.5 10.5A8 8 0 1 1 2.5 10.5A8 8 0 1 1 18.5 10.5M16.5 16.5 22 22',
  moon: 'M20.7 14A9 9 0 1 1 10 3.2 7.8 7.8 0 0 0 20.7 14Z',
  sun: 'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5 6.5 6.5M17.5 17.5 19 19M5 19 6.5 17.5M17.5 6.5 19 5',
  clock: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L15.5 14',
  shuffle:
    'M3 6H6C11 6 13 18 18 18H21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3 21 6 18 9M18 15 21 18 18 21',
  list: 'M9 6H21M9 12H21M9 18H21M3 6H4M3 12H4M3 18H4',
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  down: 'M6 9 12 15 18 9',
  close: 'M6 6 18 18M6 18 18 6',
  check: 'M4 12 10 18 20 6',
  info: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 11V16M12 7.5V8',
  star: 'M12 2 15 8.5 22 9.5 17 14.5 18.2 21.5 12 18 5.8 21.5 7 14.5 2 9.5 9 8.5Z',
  choice: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M8 12 11 15 16 9',
  judge: 'M3 8 6 11 12 4M12 13 19 20M12 20 19 13',
  blank: 'M4 20H20M6 15 7 11 16 2 20 6 11 15ZM14 4 18 8',
  code: 'M6 7 1.5 12 6 17M18 7 22.5 12 18 17M14 4 10 20',
  bulb: 'M9 18H15M10 21H14M9 15Q9 14 7.5 12.5A6.5 6.5 0 1 1 16.5 12.5Q15 14 15 15Z',
  stack: 'M2 7 12 2 22 7 12 12ZM2 12 12 17 22 12M2 17 12 22 22 17',
  link: 'M10 14A5 5 0 0 0 17 14L21 10A5 5 0 0 0 14 3L12 5M14 10A5 5 0 0 0 7 10L3 14A5 5 0 0 0 10 21L12 19',
  tree: 'M9 2H15V8H9ZM12 8V12M5 16V12H19V16M2 16H8V22H2ZM16 16H22V22H16Z',
  graph:
    'M15 5A3 3 0 1 1 9 5A3 3 0 1 1 15 5M7 18A3 3 0 1 1 1 18A3 3 0 1 1 7 18M23 18A3 3 0 1 1 17 18A3 3 0 1 1 23 18M7 18H17M5 15 10 8M19 15 14 8',
  array: 'M8 4H4V20H8M16 4H20V20H16M10 10 14 14M14 10 10 14',
  target: 'M22 12A10 10 0 1 1 12 2M17 12A5 5 0 1 1 12 7M12 12 20 4M17 3V7H21',
  flag: 'M5 21V4Q8 2 12 4T20 4V14Q16 16 12 14T5 14',
  file: 'M5 2H14L20 8V22H5ZM14 2V8H20M9 13H16M9 17H14',
  copy: 'M9 9H21V21H9ZM5 15H3V3H15V5',
  save: 'M12 3V15M7 10 12 15 17 10M4 16V21H20V16',
};
const ic = (name, size = 19) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`;
function h(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]
  );
}
const title = ['', '绪论', '线性表', '栈和队列', '串、数组和广义表', '树和二叉树', '图', '查找'],
  chIcons = ['', 'book', 'link', 'stack', 'array', 'tree', 'graph', 'search'];
const types = { choice: '选择题', blank: '填空题', judge: '判断题', code: '代码题' },
  points = { choice: 3, blank: 4, judge: 2, code: 20 };
const chapters = bank.map((v, i) => i).filter(Boolean),
  questions = {},
  lessons = {};
bank.forEach(({ questions: qs, lessons: ls }, c) => {
  ls.forEach((lesson, l) => {
    let id = c + '-' + l;
    lessons[id] = { ...lesson, c, l, id };
  });
  qs.forEach((q, i) => {
    let id = c + '_' + i;
    questions[id] = { ...q, c, id, lid: c + '-' + q.l };
  });
});
const all = Object.values(questions),
  topics = Object.values(lessons),
  by = (id) => questions[id],
  ids = (qs) => qs.map((q) => q.id),
  size = (o) => Object.keys(o).length;
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const key = 'structlab.v1',
  init = { last: '1-0', done: {}, scope: 7, stats: {}, stars: {}, attempts: [], dark: false };
let state = JSON.parse(JSON.stringify(init)),
  storageError = false;

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    storageError = true;
  }
}
function persist() {
  save();
  if (storageError) notify('无法保存到浏览器，请先导出进度。');
}
let delay;
function notify(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(delay);
  delay = setTimeout(() => t.classList.remove('show'), 2600);
}
function btn(act, body, cls = '', attrs = '') {
  return `<button class="${cls}" data-do="${act}" ${attrs}>${body}</button>`;
}
const link = (to, body, cls = '') => `<a class="${cls}" href="#${to}">${body}</a>`;
const iconBtn = (act, ico, label, cls = '') =>
  btn(act, ic(ico, 20), 'icon ' + cls, `title="${label}" aria-label="${label}"`);
const select = (name, opts, current) =>
  `<label class="select"><select id="${name}" aria-label="${name === 'scope' ? '复习范围' : '筛选'}">${opts.map(([v, t]) => `<option value="${v}" ${String(v) === String(current) ? 'selected' : ''}>${t}</option>`).join('')}</select>${ic('down', 16)}</label>`;
const range = () =>
  select(
    'scope',
    [
      [7, '全部章节'],
      [5, '前五章'],
    ],
    state.scope
  );
const chapterSelect = (id, current) =>
  select(
    id,
    [[0, '全部章节'], ...chapters.map((c) => [c, '第 ' + c + ' 章 · ' + title[c]])],
    current
  );
const logo =
  '<svg viewBox="0 0 42 42" width="39" height="39" fill="none"><path d="M2 26 21 16 40 26 21 37Z" fill="#4734d8"/><path d="M2 20 21 10 40 20 21 31Z" fill="#8c84ff" stroke="var(--card)" stroke-width="2"/><path d="M2 14 21 4 40 14 21 25Z" fill="#5b4cf1" stroke="var(--card)" stroke-width="2"/><path d="m13 14 8-4 8 4-8 4Z" fill="#d9dcff"/></svg>';
let view, part, extra;
function header() {
  const nav = [
    ['home', 'home', '复习首页'],
    ['learn', 'book', '基础知识'],
    ['practice', 'pen', '章节练习'],
    ['exam', 'exam', '期末模拟'],
    ['mistakes', 'note', '错题本'],
  ];
  document.documentElement.classList.toggle('dark', state.dark);
  $('#top').innerHTML =
    `<div class="bar">${link('home', logo + 'StructLab', 'logo')}<nav>${nav.map(([k, i, n]) => link(k, ic(i, 18) + n, view === k ? 'active' : '')).join('')}</nav><div class="tools">${btn('find', ic('search', 18) + '<span>搜索知识点、题目</span><kbd>/</kbd>', 'search', 'aria-label="搜索"')}${iconBtn('dark', state.dark ? 'sun' : 'moon', '切换明暗主题')}</div></div>`;
}
function pop(body, wide = false) {
  modal.className = wide ? 'wide' : '';
  modal.innerHTML = body;
  if (!modal.open) modal.showModal();
}
const popHead = (t) => `<div class="line"><h2>${t}</h2>${iconBtn('close', 'close', '关闭')}</div>`;
const meter = (n) => `<div class="meter"><b style="width:${n}%"></b></div>`;
const round = (a, b) => (b ? Math.round((a / b) * 100) : 0);
function ring(p, center, label) {
  return `<div class="ring" style="--p:${p}%"><div><strong>${center}</strong><small>${label}</small></div></div>`;
}
const mark = (c) => `<div class="mark c${c}">${ic(chIcons[c], 25)}</div>`;
const tag = (s, cls = '') => `<span class="tag ${cls}">${s}</span>`;
const wrong = () => all.filter((q) => state.stats[q.id]?.wrong);
const summary = () => {
  let st = Object.values(state.stats),
    n = st.reduce((n, x) => n + x.n, 0),
    ok = st.reduce((n, x) => n + x.ok, 0);
  return { n, ok, count: st.length };
};
function chapterList() {
  return chapters
    .slice(0, state.scope)
    .map((c) => {
      let ch = bank[c],
        ls = topics.filter((t) => t.c === c),
        done = ls.filter((t) => state.done[t.id]).length,
        go =
          lessons[state.last]?.c === c ? state.last : (ls.find((t) => !state.done[t.id]) || ls[0]).id;
      return `<div class="chapter">${mark(c)}<div class="chname">${link('learn/' + go, `第${'一二三四五六七'[c - 1]}章　${title[c]}`)}<small>${ls.length} 个知识点 <i></i> ${ch.questions.length} 道练习</small></div><div class="progress">${meter(round(done, ls.length))}<span>${round(done, ls.length)}%</span></div><div class="chacts">${link('learn/' + go, ic('book', 16) + '学习')}${btn('quick:' + c, ic('pen', 16) + '练习')}</div></div>`;
    })
    .join('');
}
function home() {
  let last = lessons[state.last] || topics[0],
    done = topics.filter((t) => state.done[t.id]).length,
    p = round(done, topics.length),
    s = summary();
  return `<section class="hero"><div class="heroart"><img src="./assets/hero.svg" width="580" height="272" alt=""></div>
 <div class="heroInfo"><div class="overline">DATA STRUCTURES &amp; ALGORITHMS</div><h1>数据结构与算法</h1>
 <div class="resume">${ic('clock', 17)} <span>${done || state.last !== '1-0' ? '上次学到' : '从这里开始'}</span><b>第${'一二三四五六七'[last.c - 1]}章 · ${title[last.c]}</b><em>/</em><b>${last.title}</b></div>
 <div class="actions">${link('learn/' + last.id, ic('book') + (done || state.last !== '1-0' ? '继续复习' : '开始复习'), 'primary')}${btn('random', ic('shuffle') + '随机练习', 'secondary')}</div></div></section>
 <div class="columns"><section class="card chapters"><div class="line sectionHead"><h2>章节复习</h2>${range()}</div>${chapterList()}</section>
 <aside><section class="card side"><div class="line"><h2>学习进度</h2>${iconBtn('progress', 'info', '进度说明与备份')}</div>
 <div class="overview">${ring(p, p + '%', '复习进度')}<div class="metrics">${[
   ['已学知识点', done, topics.length],
   ['已练题目', s.count, all.length],
   ['答题正确率', s.n ? round(s.ok, s.n) + '%' : '—'],
 ]
   .map(
     ([a, b, c], i) =>
       `<div><i class="dot d${i}"></i>${a}<b>${b}${c ? '<small> / ' + c + '</small>' : ''}</b></div>`
   )
   .join('')}</div></div></section>
 <section class="card side"><div class="line"><h2>题型专练</h2>${link('practice', '全部练习', 'textbtn')}</div>
 <div class="drills">${Object.entries(types)
   .map(([k, n], i) =>
     btn(
       'type:' + k,
       `<span class="typeIcon">${ic(k, 23)}</span><span>${n}<small>${all.filter((q) => q.type === k && q.c <= state.scope).length} 题</small></span>`,
       'drill t' + i
     )
   )
   .join('')}</div></section>
 <section class="card side homework"><div class="line"><h2>重点题集</h2>${ic('file', 22)}</div><p>当前范围涵盖 ${all.filter((q) => q.featured && q.c <= state.scope).length} 道练习</p>${btn('homework', '开始重点练习', 'soft full')}</section></aside></div>`;
}
