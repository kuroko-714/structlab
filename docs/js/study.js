'use strict';
// Lesson view, practice settings, exam setup and paper generation.

function codeblock(code, label = 'C 语言参考实现') {
  return `<div class="codebox"><div class="line">${label}${iconBtn('copy', 'copy', '复制代码')}</div><pre><code>${h(code)}</code></pre></div>`;
}
function learn() {
  const t = Object.hasOwn(lessons, part) ? lessons[part] : lessons[state.last],
    { id, c } = t;
  state.last = id;
  save();
  const next = topics[topics.indexOf(t) + 1],
    count = all.filter((q) => q.lid === id).length;
  return `<div class="pageHead"><div><h1>基础知识</h1><p>第${c}章 · ${title[c]}</p></div>${btn('local:' + id, ic('pen') + '随堂练习 · ' + count + ' 题', 'primary')}</div>
 <div class="study"><aside class="card outlineList"><h2>课程目录</h2>${chapters
   .map(
     (k) =>
       `<details ${c === k ? 'open' : ''}><summary>第${k}章　${title[k]}${ic('down', 16)}</summary>${topics
         .filter((x) => x.c === k)
         .map((x) =>
           link(
             'learn/' + x.id,
             `<span>${x.title}</span>${state.done[x.id] ? ic('check', 16) : ''}`,
             x.id === id ? 'selected' : ''
           )
         )
         .join('')}</details>`
   )
   .join('')}</aside>
 <article class="card lesson"><div class="line"><small>${ic('file', 16)} 第 ${c} 章 · 知识点 ${t.l + 1} / ${bank[c].lessons.length}</small>${btn('toggle:' + id, ic('check', 16) + (state.done[id] ? '已复习' : '标为已复习'), state.done[id] ? 'soft small' : 'outline small')}</div>
 <h1>${h(t.title)}</h1>${t.text.map((s) => `<p>${h(s)}</p>`).join('')}
 <section class="example"><h3>${ic('bulb')}例题推演</h3><p>${h(t.example)}</p></section>
 ${plot({ '5-6': 'tree', '6-4': 'g4', '6-5': 'dij', '6-8': 'aoe', '7-4': 'bst' }[id])}<div id="demo">${demo(id)}</div>
 ${t.pseudo ? codeblock(t.pseudo, '伪代码') : ''}${t.code ? codeblock(t.code) : ''}
 <p class="tip"><b>易错点</b>　${h(t.tip)}</p>
 <div class="actions foot">${btn('local:' + id, ic('pen') + '随堂练习', 'outline')}${btn('next:' + id, next ? '学会了，下一节' : '完成复习', 'primary')}</div>
 ${next ? '<small class="following">下一节　' + next.title + '</small>' : ''}</article></div>`;
}
let filters = { ch: 0, type: '', src: '', len: '10', order: 'shuffle' },
  bookTab = 'wrong',
  bookCh = 0;
function options(name, map, val) {
  return `<div class="options">${Object.entries(map)
    .map(([k, label]) => btn('opt:' + name + ':' + k, label, 'chip ' + (val === k ? 'on' : '')))
    .join('')}</div>`;
}
function subset() {
  return all.filter(
    (q) =>
      (+filters.ch ? q.c === +filters.ch : q.c <= state.scope) &&
      (!filters.type || q.type === filters.type) &&
      (!filters.src ||
        (filters.src === 'featured'
          ? q.featured
          : filters.src === 'new'
            ? !state.stats[q.id]
            : state.stars[q.id]))
  );
}
function hub() {
  const old = state.drill,
    qs = subset(),
    n = Math.min(qs.length, +filters.len || qs.length);
  return `<div class="pageHead"><div><h1>章节练习</h1><p>选择范围和题型，逐题查看解析。</p></div>${range()}</div>
 ${old ? resumeBlock(old, '练习', 'practice/run') : ''}
 <div class="columns"><div class="card pad form">
 <h2>组一套练习</h2>
 <h3>章节</h3>${options('ch', Object.fromEntries([[0, '所选范围'], ...chapters.slice(0, state.scope).map((i) => [i, title[i]])]), String(filters.ch))}
 <h3>题型</h3>${options('type', { '': '全部题型', ...types }, filters.type)}
 <h3>题目来源</h3>${options('src', { '': '全部题目', featured: '重点题集', new: '未练过的题', star: '我的收藏' }, filters.src)}
 <h3>题量</h3>${options('len', { 5: '5 题', 10: '10 题', 20: '20 题', all: '全部' }, filters.len)}
 <h3>顺序</h3>${options('order', { shuffle: '随机', index: '按知识点' }, filters.order)}
 <div class="actions foot"><small>符合条件 ${qs.length} 题</small>${btn('start', '开始练习 · ' + n + ' 题', 'primary', n ? '' : 'disabled')}</div></div>
 <aside><section class="card side"><h2>练习记录</h2>${historyList(false)}</section></aside></div>`;
}
const doneText = (s) =>
  s.total !== undefined ? s.total + ' 分' : s.correct + ' / ' + s.count + ' 题正确';
function historyList(exam) {
  let items = state.attempts.filter((s) => !!s.exam === exam);
  return items.length
    ? items
        .map((s) =>
          btn(
            'result:' + s.id,
            `<span>${h(s.label)}<small>${h(s.date)}</small></span><b>${doneText(s)}</b>`,
            'history'
          )
        )
        .join('')
    : '<p class="quiet">完成' +
        (exam ? '模拟考试' : '一组练习') +
        '后，可以在这里回看作答和解析。</p>';
}
const filled = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const answered = (s) => s.ids.filter((id) => filled(s.answers[id])).length;
function resumeBlock(s, label, to) {
  return `<div class="resumeBlock line"><div><b>进行中的${label} · ${h(s.label)}</b><p>已答 ${answered(s)} / ${s.ids.length} 题 ${s.exam ? '　剩余 <b class="timer"></b>' : ''}</p></div><div class="actions">${btn('discard:' + (s.exam ? 'exam' : 'drill'), '放弃', 'textbtn')}${link(to, '继续' + label, 'primary')}</div></div>`;
}
function start(qs, label, exam = false) {
  if (!qs.length) return notify('当前没有符合条件的题目');
  let k = exam ? 'exam' : 'drill';
  if (state[k]) {
    confirmAction(
      '替换当前' + (exam ? '试卷' : '练习') + '？',
      '已提交的单题记录会保留，未完成的作答将被替换。',
      () => {
        delete state[k];
        start(qs, label, exam);
      }
    );
    return;
  }
  const now = Date.now();
  state[k] = {
    id: String(now),
    answers: {},
    results: {},
    flags: {},
    ids: ids(qs),
    index: 0,
    label,
    exam,
    ...(exam ? { end: now + minutes * 60000, minutes } : {}),
  };
  persist();
  go((exam ? 'exam' : 'practice') + '/run');
}
let minutes = 90;
function examHub() {
  return `<div class="pageHead"><div><h1>期末模拟</h1><p>从所选章节随机组卷，满分 100 分。</p></div></div>
 ${state.exam ? resumeBlock(state.exam, '考试', 'exam/run') : ''}
 <div class="columns"><section class="card pad form"><div class="line"><h2>综合模拟卷</h2>${tag('22 题 · 100 分')}</div>
 <div class="parts">${Object.entries(types)
   .map(
     ([k, n], i) =>
       `<div class="line"><strong>${ic(k, 21)}${n}</strong><span>${[10, 5, 5, 2][i]} 题 × ${points[k]} 分</span><b>${[30, 20, 10, 40][i]} 分</b></div>`
   )
   .join('')}</div>
 <h3>考试范围</h3>${options('scope', { 5: '第 1–5 章', 7: '第 1–7 章' }, String(state.scope))}
 <h3>考试时长</h3>${options('minutes', { 60: '60 分钟', 90: '90 分钟', 120: '120 分钟' }, String(minutes))}
 <p class="tip">离开页面后继续计时，到时自动交卷。客观题自动判分，代码题按参考答案和评分点自评。题量及分值为复习设置。</p>
 ${state.exam ? link('exam/run', '继续考试', 'primary full') : btn('begin', '开始模拟考试', 'primary full')}</section>
 <aside><section class="card side"><h2>模拟记录</h2>${historyList(true)}</section></aside></div>`;
}
function paper() {
  let out = [],
    used = new Set();
  for (const [k, count] of Object.entries({ choice: 10, blank: 5, judge: 5, code: 2 })) {
    let group = shuffle(chapters.slice(0, state.scope)),
      slice = shuffle(all.filter((q) => q.type === k && q.c <= state.scope));
    for (let i = 0; i < count; i++) {
      let c = group[i % group.length],
        q = slice.find((q) => q.c === c && !used.has(q.id)) || slice.find((q) => !used.has(q.id));
      out.push(q);
      used.add(q.id);
    }
  }
  return out;
}
