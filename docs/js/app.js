'use strict';
// Search, backups, hash routing and interaction handlers.

function searchResult(v = '') {
  let str = norm(v),
    match = (s) => norm(s).includes(str);
  let top = topics.filter((t) =>
      match(title[t.c] + ' ' + t.title + ' ' + t.text.join(' ') + t.example + (t.code || ''))
    ),
    qs = all.filter((q) => match(title[q.c] + q.q + lessons[q.lid].title));
  $('#found').innerHTML = !str
    ? '<p class="quiet">试试搜索「顺序表」「KMP」或「最短路」</p>'
    : `<h3>知识点 · ${top.length}</h3>${top.map((t) => link('learn/' + t.id, '第' + t.c + '章　' + t.title, 'hit')).join('')}<h3>练习题 · ${qs.length}</h3>${questionLinks(qs)}`;
}
function progress() {
  pop(
    popHead('学习进度与备份') +
      `<p>进度按全部 ${topics.length} 个知识点计算。学完一节后，点击“标为已复习”或“学会了，下一节”记录进度。</p>
 <p>已练题目按题目去重，正确率按所有已评分作答计算。未作答就交卷计错，代码题全部评分点达成计为正确。</p>
 <p>数据只保存在当前浏览器。更换浏览器或移动文件前，可导出备份。</p>
 <div class="actions">${btn('download', ic('save') + '导出进度', 'outline')}${btn('upload', '导入进度', 'outline')}<input hidden id="restore" type="file" accept="application/json,.json"></div>
 ${btn('resetRead', '清空已学标记，从第一章开始', 'textbtn block')}</div>`
  );
}
function exportState() {
  let a = document.createElement('a');
  a.download = 'StructLab-学习进度.json';
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ key, state })], { type: 'application/json' })
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
async function restore(file) {
  if (!file) return;
  try {
    const obj = JSON.parse(await file.text());
    if (obj.key !== key) throw Error();
    const s = readProgress(obj.state);
    confirmAction('恢复备份？', '当前浏览器中的学习和考试记录将由备份替换。', () => {
      state = s;
      storageError = false;
      persist();
      go('home');
      notify('已恢复学习进度');
    });
  } catch {
    notify('无法识别这个进度文件');
  }
}
let confirmCallback;
function confirmAction(t, p, callback, action = '确定') {
  confirmCallback = callback;
  pop(
    popHead(t) +
      '<p>' +
      h(p) +
      '</p><div class="actions end">' +
      btn('close', '取消', 'outline') +
      btn('confirm', action, 'primary') +
      '</div>'
  );
}
function render(top = true) {
  [view, part, extra] = location.hash.slice(1).split('/');
  if (!['home', 'learn', 'practice', 'exam', 'mistakes'].includes(view)) view = 'home';
  const s = current();
  let html =
    view === 'home'
      ? home()
      : view === 'learn'
        ? learn()
        : view === 'mistakes'
          ? mistakes()
          : part === 'run' && s
            ? run(s)
            : part === 'result' && s
              ? report(s)
              : view === 'exam'
                ? examHub()
                : hub();
  header();
  root.innerHTML = html;
  if (storageError)
    root.insertAdjacentHTML(
      'afterbegin',
      '<p class="tip">本次进度无法自动保存。请从首页学习进度中导出备份。</p>'
    );
  document.title =
    {
      home: '数据结构与算法',
      learn: lessons[state.last]?.title,
      practice: '章节练习',
      exam: '期末模拟',
      mistakes: '错题本',
    }[view] + ' · StructLab';
  if (top) window.scrollTo(0, 0);
  checkTime();
}
function go(route) {
  modal.close();
  if (location.hash === '#' + route) {
    frame = 0;
    render();
  } else location.hash = route;
}
function react() {
  frame = 0;
  modal.close();
  render();
}
window.addEventListener('hashchange', react);
document.addEventListener('input', (e) => {
  let t = e.target;
  if (t.id === 'lookup') searchResult(t.value);
  if (t.id === 'entry') {
    let s = current();
    s.answers[s.ids[s.index]] = t.value;
    save();
    if (s.exam) {
      $('.numbers .current')?.classList.toggle('chosen', filled(t.value));
      $('.sheet .line small').textContent = answered(s) + ' / ' + s.ids.length;
    }
  }
});
document.addEventListener('change', (e) => {
  let t = e.target;
  if (t.id === 'scope') {
    state.scope = +t.value;
    filters.ch = 0;
    save();
    render(false);
  }
  if (t.id === 'bookCh') {
    bookCh = t.value;
    render(false);
  }
  if (t.id === 'restore') restore(t.files[0]);
});
document.addEventListener('keydown', (ev) => {
  const t = ev.target;
  if (
    t.id === 'entry' &&
    t.tagName === 'TEXTAREA' &&
    ev.key === 'Tab' &&
    !t.readOnly &&
    !ev.shiftKey
  ) {
    ev.preventDefault();
    t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end');
    t.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (ev.key === 'Enter' && t.id === 'entry' && t.tagName === 'INPUT' && !t.readOnly)
    $('[data-do="submit"]')?.click();
  if (ev.key === '/' && !modal.open && !['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName)) {
    ev.preventDefault();
    $('[data-do="find"]').click();
  }
});
modal.addEventListener('click', (e) => {
  const r = modal.getBoundingClientRect();
  if (
    (e.target === modal &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) ||
    e.target.closest('a')
  )
    modal.close();
});
document.addEventListener('click', async (e) => {
  let el = e.target.closest('[data-do]');
  if (!el || el.disabled) return;
  const [act, a, b] = el.dataset.do.split(':'),
    s = current(),
    id = s?.ids[s.index],
    q = by(id);
  if (checkTime()) return;
  switch (act) {
    case 'close':
      modal.close();
      break;
    case 'confirm':
      modal.close();
      confirmCallback?.();
      break;
    case 'find':
      pop(
        popHead('搜索知识点和题目') +
          '<input id="lookup" placeholder="输入关键词…" autocomplete="off"><div id="found"></div>',
        true
      );
      searchResult();
      $('#lookup').focus();
      break;
    case 'dark':
      state.dark = !state.dark;
      save();
      header();
      break;
    case 'progress':
      progress();
      break;
    case 'download':
      exportState();
      break;
    case 'upload':
      $('#restore').click();
      break;
    case 'resetRead':
      confirmAction('从头复习？', '将清空所有知识点的已学标记，练习和模拟记录会保留。', () => {
        state.done = {};
        state.last = '1-0';
        persist();
        render(false);
      });
      break;
    case 'step':
      frame = +a ? frame + +a : 0;
      $('#demo').innerHTML = demo(state.last);
      break;
    case 'toggle':
      if (state.done[a]) delete state.done[a];
      else state.done[a] = true;
      save();
      render(false);
      break;
    case 'next': {
      state.done[a] = true;
      save();
      const next = topics[topics.indexOf(lessons[a]) + 1];
      if (next) state.last = next.id;
      save();
      go(next ? 'learn/' + next.id : 'home');
      break;
    }
    case 'copy': {
      let code = el.closest('.codebox').querySelector('code');
      try {
        await navigator.clipboard.writeText(code.textContent);
        notify('代码已复制');
      } catch {
        let r = document.createRange();
        r.selectNodeContents(code);
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        notify('已选中代码，请手动复制');
      }
      break;
    }
    case 'opt':
      if (a === 'tab') bookTab = b;
      else if (a === 'minutes') minutes = +b;
      else if (a === 'scope') {
        state.scope = +b;
        filters.ch = 0;
        save();
      } else filters[a] = b;
      render(false);
      break;
    case 'quick':
      start(
        all.filter((q) => q.c === +a),
        title[a] + ' · 章节练习'
      );
      break;
    case 'type':
      start(
        shuffle(all.filter((q) => q.type === a && q.c <= state.scope)).slice(0, 10),
        types[a] + '专练'
      );
      break;
    case 'random':
      start(shuffle(all.filter((q) => q.c <= state.scope)).slice(0, 10), '随机练习');
      break;
    case 'local':
      start(
        all.filter((q) => q.lid === a),
        lessons[a].title
      );
      break;
    case 'single':
      modal.close();
      start([by(a)], lessons[by(a).lid].title);
      break;
    case 'homework':
      filters = { ch: 0, type: '', src: 'featured', len: '10', order: 'index' };
      go('practice');
      break;
    case 'start': {
      const qs = subset();
      start(
        (filters.order === 'shuffle' ? shuffle(qs) : qs.sort((x, y) => x.c - y.c || x.l - y.l)).slice(
          0,
          +filters.len || qs.length
        ),
        (title[filters.ch] || '综合') +
          ' · ' +
          (filters.src === 'featured' ? '重点题集' : types[filters.type] || '混合练习')
      );
      break;
    }
    case 'retry':
      start(bookItems(), bookTab === 'wrong' ? '错题重练' : '收藏练习');
      break;
    case 'begin':
      start(paper(), '第 1–' + state.scope + ' 章综合卷', true);
      break;
    case 'discard':
      confirmAction('放弃本次作答？', '已提交的单题记录会保留，未完成的作答将丢失。', () => {
        delete state[a];
        persist();
        go(view);
      });
      break;
    case 'leave':
      persist();
      go(view);
      break;
    case 'result':
      go(view + '/result/' + a);
      break;
    case 'flag':
      s.flags[id] = !s.flags[id];
      save();
      render(false);
      break;
    case 'star':
      if (state.stars[a]) delete state.stars[a];
      else state.stars[a] = true;
      save();
      if (!modal.open && view === 'mistakes') render(false);
      else el.outerHTML = star(by(a));
      notify(state.stars[a] ? '已加入收藏' : '已取消收藏');
      break;
    case 'answer':
      if (s.results[id] === undefined) {
        s.answers[id] = q.type === 'judge' ? +a === 0 : +a;
        save();
        render(false);
      }
      break;
    case 'move':
    case 'jump':
      s.index = act === 'jump' ? +a : s.index + +a;
      save();
      render();
      break;
    case 'reveal':
    case 'submit': {
      if (s.exam || s.results[id] !== undefined) break;
      if (act === 'submit' && !filled(s.answers[id])) return notify('请先作答');
      if (act === 'reveal') {
        confirmAction('查看参考答案？', '本题会计为未答对，稍后可从错题本重练。', () => {
          s.results[id] = 0;
          stat(id, false);
          persist();
          render(false);
        });
        break;
      }
      if (q.type === 'code') s.results[id] = null;
      else {
        let ok = grade(q, s.answers[id]);
        s.results[id] = ok ? 1 : 0;
        stat(id, ok);
      }
      persist();
      render(false);
      $('.explain')?.scrollIntoView({ block: 'nearest' });
      break;
    }
    case 'rate': {
      if (s.results[a] !== null) break;
      const chosen = [...el.closest('.rubric').querySelectorAll('input:checked')].map(
        (i) => +i.value
      );
      (s.ratings ||= {})[a] = chosen;
      s.results[a] = chosen.length / by(a).checks.length;
      stat(a, s.results[a] === 1);
      calc(s);
      persist();
      if (part === 'result') {
        render();
        notify('自评已计入成绩');
      } else {
        render(false);
        $('.question .foot')?.scrollIntoView({ block: 'nearest' });
      }
      break;
    }
    case 'end': {
      let remaining = s.ids.filter((k) =>
        s.exam ? !filled(s.answers[k]) : s.results[k] === undefined
      ).length;
      let pend = s.ids.find((k) => s.results[k] === null);
      if (!s.exam && pend) {
        s.index = s.ids.indexOf(pend);
        render();
        notify('请先完成本题自评');
        $('.rubric')?.scrollIntoView({ block: 'center' });
        break;
      }
      let note = remaining
        ? '还有 ' + remaining + ' 题未' + (s.exam ? '作答' : '提交') + '，将按未答对处理。'
        : '';
      if (!s.exam && !remaining) finish(s);
      else
        confirmAction(
          s.exam ? '确定交卷？' : '结束这组练习？',
          note + (s.exam ? '交卷后无法修改答案，已作答代码题请在成绩页自评。' : ''),
          () => finish(s),
          s.exam ? '确认交卷' : '结束练习'
        );
      break;
    }
    case 'expand': {
      let open = !!$('details.entry:not([open])');
      document.querySelectorAll('details.entry').forEach((d) => (d.open = open));
      el.textContent = open ? '收起全部' : '展开全部';
      break;
    }
    case 'pending': {
      let id = s.ids.find((x) => s.results[x] === null),
        d = $('#r' + id);
      d.open = true;
      d.scrollIntoView({ block: 'start' });
      break;
    }
    case 'redo':
      start(s.ids.filter((k) => s.results[k] != null && s.results[k] < 1).map(by), '错题重练');
      break;
  }
});
try {
  const s = JSON.parse(localStorage.getItem(key));
  if (s) state = readProgress(s);
} catch {
  storageError = true;
}
setInterval(checkTime, 1000);
react();
