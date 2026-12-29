'use strict';
// Answer normalization, scoring, review and mistake tracking.

function norm(v) {
  return String(v)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s，,、]/g, '')
    .replace(/→/g, '->')
    .replace(/[−–]/g, '-');
}
function grade(q, v) {
  if (!filled(v)) return false;
  return q.type === 'blank'
    ? q.a.some((a) => {
        const x = norm(a),
          y = norm(v);
        return x === y || (/^[0-9a-z]{3,}$/i.test(x) && x === y.replace(/->/g, ''));
      })
    : q.a === v;
}
function val(q, a) {
  if (!filled(a)) return '未作答';
  if (q.type === 'choice') return 'ABCD'[a] + '　' + q.opts[a];
  if (q.type === 'judge') return a ? '正确' : '错误';
  return a;
}
const rightLabel = (q) => val(q, q.type === 'blank' ? q.a[0] : q.a);
function stat(id, ok) {
  const s = (state.stats[id] ||= { n: 0, ok: 0 });
  s.n++;
  if (ok) s.ok++;
  s.wrong = !ok;
}
function finish(s) {
  s.date = new Date().toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  for (const id of s.ids) {
    if (s.results[id] !== undefined) continue;
    let q = by(id),
      v = s.answers[id];
    if (q.type === 'code' && filled(v) && s.exam) {
      s.results[id] = null;
      continue;
    }
    let ok = q.type !== 'code' && grade(q, v);
    s.results[id] = ok ? 1 : 0;
    stat(id, ok);
  }
  s.count = s.ids.length;
  calc(s);
  state.attempts.unshift(s);
  delete state[s.exam ? 'exam' : 'drill'];
  persist();
  go((s.exam ? 'exam' : 'practice') + '/result/' + s.id);
}
function calc(s) {
  s.correct = s.ids.filter((id) => s.results[id] === 1).length;
  if (s.exam)
    s.total = s.ids.reduce((total, id) => total + points[by(id).type] * (s.results[id] || 0), 0);
}
function checkTime() {
  let s = state.exam;
  if (!s) return false;
  let v = Math.ceil((s.end - Date.now()) / 1000);
  if (v <= 0) {
    modal.close();
    finish(s);
    notify('时间到，试卷已自动提交');
    return true;
  }
  document.querySelectorAll('.timer').forEach((el) => {
    el.textContent =
      String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
    el.classList.toggle('urgent', v <= 300);
  });
  return false;
}
function star(q) {
  return iconBtn(
    'star:' + q.id,
    'star',
    state.stars[q.id] ? '取消收藏' : '收藏此题',
    state.stars[q.id] ? 'starred' : ''
  );
}
function answerArea(q, v, lock) {
  if (q.type === 'code')
    return `<textarea aria-label="代码作答" id="entry" spellcheck="false" ${lock ? 'readonly' : ''} placeholder="在这里写下 C 代码或伪代码…">${h(v)}</textarea><small>按 Tab 缩进 · 提交后对照参考答案自评</small>`;
  if (q.type === 'blank')
    return `<input aria-label="填空作答" id="entry" autocomplete="off" ${lock ? 'readonly' : ''} value="${h(v)}" placeholder="输入你的答案">`;
  let choices = q.type === 'choice' ? q.opts : ['正确', '错误'];
  return `<div class="answers">${choices
    .map((a, i) => {
      let value = q.type === 'choice' ? i : i === 0;
      return btn(
        'answer:' + i,
        `<span>${q.type === 'choice' ? 'ABCD'[i] : i ? '×' : '√'}</span>${h(a)}`,
        'answer ' +
          (lock && q.a === value ? 'correct' : v === value ? (lock ? 'incorrect' : 'chosen') : ''),
        `aria-pressed="${v === value}" ${lock ? 'disabled' : ''}`
      );
    })
    .join('')}</div>`;
}
function explanation(q, v, score, showMine = false) {
  let mine = showMine
    ? q.type === 'code' && filled(v)
      ? codeblock(v, '你的作答')
      : `<p>你的答案　${h(val(q, v))}</p>`
    : '';
  let block =
    q.type === 'code'
      ? codeblock(q.pseudo, '伪代码') + codeblock(q.a)
      : `<p><b>参考答案　${h(rightLabel(q))}</b></p>`;
  return `<div class="explain">${mine}${score !== null ? tag(score === 1 ? '回答正确' : score > 0 ? '部分正确' : '未答对', score === 1 ? 'good' : 'bad') : tag('待自评')}${block}<p class="why"><b>解析</b>　${h(q.why)}</p>
 ${score === null ? `<div class="rubric"><h3>勾选自己做到的评分点</h3>${q.checks.map((a, i) => `<label><input type="checkbox" name="rubric" value="${i}">${h(a)}</label>`).join('')}${btn('rate:' + q.id, '确认自评', 'primary')}</div>` : ''}
 ${link('learn/' + q.lid, ic('book', 16) + '复习 · ' + lessons[q.lid].title, 'textbtn')}</div>`;
}
const current = () =>
  part === 'result'
    ? state.attempts.find((s) => s.id === extra)
    : state[view === 'exam' ? 'exam' : 'drill'];
function run(s) {
  let { ids: arr, index: i, exam } = s,
    id = arr[i],
    q = by(id),
    v = s.answers[id],
    score = s.results[id],
    lock = score !== undefined,
    last = i === arr.length - 1;
  return `<div class="pageHead"><div>${link(view, ic('grid', 16) + (exam ? '期末模拟' : '章节练习'), 'textbtn')}<h1 class="subheading">${h(s.label)}</h1></div>
 ${exam ? '<strong class="clock">' + ic('clock') + '<span class="timer"></span></strong>' : btn('leave', '保存并退出', 'outline')}</div>
 <div class="columns run"><div class="card pad question">
 <div class="line"><div class="tags">${tag(types[q.type])}${exam ? tag(points[q.type] + ' 分') : tag('第' + q.c + '章 · ' + title[q.c], 'neutral') + (q.featured ? tag('重点题集', 'amber') : '')}</div>${exam ? iconBtn('flag', 'flag', '标记本题', s.flags[id] ? 'starred' : '') : star(q)}</div>
 <div class="stem">${i + 1}. ${h(q.q)}</div>${diagramFor(q)}${answerArea(q, v, lock)}
 ${lock ? explanation(q, v, score) : ''}
 <div class="line foot"><div class="actions">${btn('move:-1', '上一题', 'outline', i ? '' : 'disabled')}${!exam && !lock ? btn('reveal', '查看答案', 'textbtn') : ''}</div>
 <div class="actions">${!exam && !lock ? btn('submit', q.type === 'code' ? '提交并自评' : '提交答案', 'primary') : last ? btn('end', exam ? '交卷' : '完成练习', 'primary', !exam && score === null ? 'disabled' : '') : btn('move:1', '下一题', 'primary', !exam && score === null ? 'disabled' : '')}</div></div></div>
 <aside><section class="card side sheet"><div class="line"><h2>答题卡</h2><small>${exam ? answered(s) : arr.filter((x) => s.results[x] != null).length} / ${arr.length}</small></div>
 <div class="numbers">${arr.map((x, j) => btn('jump:' + j, j + 1, (i === j ? 'current ' : '') + (exam ? (filled(s.answers[x]) ? 'chosen' : '') : s.results[x] == null ? '' : s.results[x] === 1 ? 'correct' : 'incorrect') + (s.flags[x] ? ' flagged' : ''))).join('')}</div>
 <small>${exam ? '紫色为已答，橙点为已标记' : '绿色为正确，红色为需订正'}</small>
 ${btn('end', exam ? '提交试卷' : '结束练习', 'soft full')}</section></aside></div>`;
}
function report(s) {
  const pending = s.ids.filter((x) => s.results[x] === null),
    missed = s.ids.filter((x) => s.results[x] != null && s.results[x] < 1),
    rate = round(s.correct, s.count);
  return `<div class="pageHead"><div><h1>${s.exam ? '模拟成绩' : '练习结果'}</h1><p>${h(s.label)} · ${h(s.date)}</p></div>${link(view, '返回' + (s.exam ? '期末模拟' : '章节练习'), 'outline')}</div>
 <section class="card pad report">${ring(s.exam ? s.total : rate, s.exam ? s.total + ' 分' : rate + '%', s.exam ? (pending.length ? '当前分数' : '总成绩') : '正确率')}<div><h2>${s.exam ? '满分 100 分' : '共 ' + s.count + ' 题'}</h2><p>答对 ${s.correct} 题　需订正 ${missed.length} 题　待自评 ${pending.length} 题</p>${pending.length ? '<small>已作答代码题需勾选评分点，确认自评后计分。</small>' : ''}</div><div class="actions">${pending.length ? btn('pending', '代码题自评', 'primary') : missed.length ? btn('redo', '重练错题', 'primary') : link(view, '再来一组', 'primary')}</div></section>
 <div class="line answersHead"><h2>逐题解析</h2>${btn('expand', '展开全部', 'textbtn')}</div>
 ${s.ids
   .map((id, i) => {
     let q = by(id),
       score = s.results[id];
     return `<details class="card entry" id="r${id}"><summary>${tag(score === null ? '待自评' : s.exam ? score * points[q.type] + ' 分' : score === 1 ? '正确' : '订正', score === null ? '' : score === 1 ? 'good' : 'bad')}<span>${i + 1}. ${h(q.q)}</span>${ic('down', 18)}</summary>
 <div class="detail"><div class="line"><b>${types[q.type]} · ${title[q.c]}</b>${star(q)}</div><p>${h(q.q)}</p>${diagramFor(q)}${q.opts ? q.opts.map((a, j) => '<p>' + 'ABCD'[j] + '　' + h(a) + '</p>').join('') : ''}${explanation(q, s.answers[id], score, true)}
 ${s.ratings?.[id] ? '<div class="quiet">' + q.checks.map((x, j) => (s.ratings[id].includes(j) ? '✓ ' : '– ') + h(x)).join('<br>') + '</div>' : ''}</div></details>`;
   })
   .join('')}`;
}
function bookItems() {
  return (bookTab === 'wrong' ? wrong() : all.filter((q) => state.stars[q.id])).filter(
    (q) => bookCh == 0 || q.c == bookCh
  );
}
function mistakes() {
  const qs = bookItems();
  return `<div class="pageHead"><div><h1>错题本</h1><p>答错的题会自动收录，重新答对后移出。</p></div>${btn('retry', bookTab === 'wrong' ? '重练错题' : '练习收藏', 'primary', qs.length ? '' : 'disabled')}</div>
 <div class="line answersHead">${options('tab', { wrong: '待订正 ' + wrong().length, star: '收藏 ' + size(state.stars) }, bookTab)}${chapterSelect('bookCh', bookCh)}</div>
 ${qs.length ? questionLinks(qs) : '<section class="card empty">' + ic('note', 40) + '<h2>暂无' + (bookTab === 'wrong' ? '待订正题目' : '收藏题目') + '</h2>' + link('practice', '去练习', 'soft') + '</section>'}`;
}
function questionLinks(qs) {
  return qs
    .map(
      (q) =>
        `<div class="card item"><button data-do="single:${q.id}"><small>第${q.c}章 · ${title[q.c]}　${types[q.type]}${q.featured ? ' · 重点题集' : ''}</small><span>${h(q.q)}</span></button>${star(q)}</div>`
    )
    .join('');
}
