import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const docs = new URL('../docs/', import.meta.url);
const read = (name) => readFileSync(new URL(name, docs), 'utf8');
const index = read('index.html');
const sources = [...index.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map((m) => m[1]);

// A small DOM shell lets the framework-free scripts run with the same load order as index.html.
function launch(progress = null) {
  const stub = {
    close() {},
    addEventListener() {},
    classList: { toggle() {}, add() {}, remove() {} },
    innerHTML: '',
  };
  const elements = new Map();
  const context = vm.createContext({
    document: {
      ...stub,
      documentElement: stub,
      querySelector(selector) {
        if (!elements.has(selector)) elements.set(selector, { ...stub });
        return elements.get(selector);
      },
      querySelectorAll() {
        return [];
      },
    },
    localStorage: { getItem: () => progress, setItem() {} },
    location: { hash: '' },
    addEventListener() {},
    scrollTo() {},
    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
  });
  context.window = context;
  for (const source of sources) vm.runInContext(read(source), context, { filename: source });
  const run = (code) => vm.runInContext(code, context);
  return { run, app: elements.get('#app') };
}

test('The entry point loads locally or under a project subpath', () => {
  assert.equal(sources.length, 13);
  for (const file of [...sources, './assets/styles.css', './assets/hero.svg']) {
    assert.match(file, /^\.\//);
    assert.doesNotMatch(read(file), /file:\/\/|[A-Z]:\\|pdfPaths|courseLink|\.pdf\b/i);
  }
  const { run, app } = launch();
  assert.match(app.innerHTML, /开始复习/);
  assert.equal(run('state.last'), '1-0');
  assert.equal(run('size(state.done)+size(state.stats)+state.attempts.length'), 0);
});
test('All topics, diagrams, prompts and solutions render', () => {
  const { run } = launch();
  assert.equal(run('topics.length'), 64);
  assert.equal(run('size(demos)'), 13);
  assert.equal(run('all.length'), 240);
  assert.equal(run('all.filter(q=>q.featured).length'), 97);
  assert.equal(run('topics.every(t=>all.some(q=>q.lid===t.id))'), true);
  assert.equal(
    run(`topics.every(t=>{
  part=t.id;frame=0;
  return !('src' in t)&&learn().includes(h(t.title))&&!learn().includes('undefined');
 })`),
    true
  );
  assert.equal(
    run(`Object.entries(demos).every(([lid,[name,steps]])=>steps.every((step,i)=>{
    frame=i;return lessons[lid]&&!/undefined|NaN/.test(demo(lid));
 }))`),
    true
  );
  assert.equal(
    run(`all.every(q=>lessons[q.lid]&&types[q.type]&&q.q&&q.why&&
 !/undefined|NaN/.test(run({ids:[q.id],index:0,answers:{},flags:{},results:{[q.id]:1},label:'Test'})))`),
    true
  );
});
test('Answer keys, blank aliases and code rubrics are complete', () => {
  const { run } = launch();
  assert.equal(
    run('Object.keys(types).map(k=>all.filter(q=>q.type===k).length).join()'),
    '77,64,57,42'
  );
  assert.equal(
    run(`all.every(q=>{
 if(q.type==='code')return q.a&&q.pseudo&&q.checks.length===4&&q.checks.every(Boolean);
 if(grade(q,''))return false;
 if(q.type==='blank')return q.a.length&&q.a.every(a=>grade(q,a));
 if(q.type==='judge')return typeof q.a==='boolean'&&grade(q,q.a)&&!grade(q,!q.a);
 return q.opts.length===4&&q.opts[q.a]&&grade(q,q.a)&&!grade(q,(q.a+1)%4)
 })`),
    true
  );
  assert.equal(run("grade({type:'blank',a:['ABDEFC']},'A → B → D → E → F → C')"), true);
});
test('Both scopes draw 22 unique questions worth 100 points', () => {
  const { run } = launch();
  for (const scope of [5, 7]) {
    run('state.scope=' + scope);
    assert.equal(
      run(`Array.from({length:100},()=>paper()).every(qs=>
  new Set(ids(qs)).size===22&&qs.length===22&&new Set(qs.map(q=>q.c)).size===state.scope&&
  qs.every(q=>q.c<=state.scope)&&qs.reduce((s,q)=>s+points[q.type],0)===100&&
  Object.keys(types).map(k=>qs.filter(q=>q.type===k).length).join()==='10,5,5,2')`),
      true
    );
  }
});
test('Scoring waits for self-review, then counts partial credit and restores progress', () => {
  const { run } = launch();
  run(`start(paper(),'test',true);
 const session=state.exam;
 session.ids.forEach(id=>{let q=by(id);session.answers[id]=q.type==='blank'?q.a[0]:q.a});
 finish(session)`);
  assert.equal(run('session.total'), 60);
  assert.equal(run('session.correct'), 20);
  run('session.results[session.ids[20]]=0.25;session.results[session.ids[21]]=1;calc(session)');
  assert.equal(run('session.total'), 85);
  const reloaded = launch(run('JSON.stringify(state)'));
  assert.equal(reloaded.run('state.attempts[0].total'), 85);
  assert.equal(reloaded.run('storageError'), false);
});
test('Progress import accepts older study positions and rejects invalid IDs', () => {
  const { run } = launch();
  assert.equal(run("readProgress({...state,last:'2-2',done:{'1-0':true}}).last"), '2-2');
  assert.throws(() => run("readProgress({...state,last:'unknown'})"));
  assert.throws(() => run('readProgress({...state,stars:{unknown:true}})'));
  run("start(paper(),'test',true);state.exam.end=Date.now()-5;checkTime()");
  assert.equal(run('state.attempts[0].total'), 0);
  assert.equal(run('wrong().length'), 22);
  run('stat(wrong()[0].id,true)');
  assert.equal(run('wrong().length'), 21);
});
