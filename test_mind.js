const M = require('./mind.js'),
  { MIN, DAY } = M;
let bad = 0,
  T = 1.8e12;
const ok = (n, c, x) => {
  console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x));
  c || bad++;
};
let m = M.mind();
for (let i = 0; i < 4; i++) M.learn(m, 'py.if', true, 'write', (T += 5 * MIN));
ok('writing it right four times: known', M.level(m, 'py.if', T) === 3, m.stars);
let p = m.stars['py.if'].p;
M.trip(m, 'eq', 'py.if', 'if x = 3:', T);
let r = M.solved(m, (T += 20e3));
ok('one quick mistake in something known is a one-off', r.slip && !r.weak && m.stars['py.if'].p === p, r);
ok('and it is not a weak spot', !M.weak(m).length && M.slips(m) === 1);
for (let i = 0; i < 2; i++) {
  T += DAY;
  M.trip(m, 'eq', 'py.if', 'if y' + i + ' = 3:', T);
  r = M.solved(m, (T += 15e3));
}
ok('the third time in two weeks it is no longer a one-off', r.weak && !r.slip && M.weak(m)[0] === 'eq', r);
m = M.mind();
T += DAY;
M.trip(m, 'eq', 'py.if', 'if a = 1:', T);
r = M.solved(m, (T += 20e3));
ok('new idea: a mistake is watched, not judged', !r.slip && !r.weak && m.traps.eq.state === 'watch', r);
T += 20 * MIN;
M.trip(m, 'eq', 'py.if', 'if b = 1:', T);
r = M.solved(m, (T += 5 * MIN));
ok('again: a weak spot', r.weak && r.fresh);
m = M.mind();
for (let i = 0; i < 4; i++) M.learn(m, 'py.if', true, 'write', (T += 5 * MIN));
M.trip(m, 'eq', 'py.if', 'if a = 1:', T);
M.helped(m);
r = M.solved(m, (T += 20e3));
ok('needed help: not a one-off', !r.slip);
m = M.mind();
T += DAY;
M.trip(m, 'name', 'py.var', 'prnt(x)', T, true);
r = M.solved(m, (T += 30e3));
ok('a typing mistake is a one-off even when all is new', r.slip, r);
m = M.mind();
M.trip(m, 'eq', 'py.if', 'x', T);
M.trip(m, 'eq', 'py.if', 'x', T + 5e3);
r = M.solved(m, (T += 100e3));
M.trip(m, 'eq', 'py.if', 'x', (T += 10e3));
r = M.solved(m, (T += 70e3));
ok('the same trouble twice in a row counts once', !r.weak && m.traps.eq.hits.length === 2, m.traps);
m = M.mind();
m.traps.eq = {
  hits: [
    { at: T, line: 'a' },
    { at: T, line: 'b' },
  ],
  slips: [],
  state: 'weak',
  step: 0,
  due: T,
  star: 'py.if',
};
let L = M.next(m, ['py.print', 'py.if'], T, []);
ok('weak spots come first', L[0].do === 'trap' && L[0].id === 'eq', L);
M.drilled(m, 'eq', true, T);
ok(
  'comes back after ten minutes',
  m.traps.eq.due === T + 10 * MIN && !M.next(m, [], T + MIN, []).length && M.next(m, [], T + 11 * MIN, []).length === 1,
);
M.drilled(m, 'eq', true, T + 2 * MIN);
ok('right too soon does not count twice', m.traps.eq.step === 1);
M.drilled(m, 'eq', true, (T += 11 * MIN));
M.drilled(m, 'eq', true, (T += DAY + MIN));
let s = M.drilled(m, 'eq', true, (T += 4 * DAY + MIN));
ok('gone after ten minutes, a day and four days', s === 'gone' && !M.weak(m).length, m.traps);
m.traps.eq.state = 'weak';
m.traps.eq.step = 2;
M.drilled(m, 'eq', false, T);
ok('wrong: from the start', m.traps.eq.step === 0 && M.weak(m).length === 1);
M.forgive(m, 'eq');
ok('your word counts', !M.weak(m).length);
m = M.mind();
M.learn(m, 'py.for', true, 'pick', T, true);
let a = m.stars['py.for'].p;
M.learn(m, 'py.while', true, 'write', T, true);
ok('writing proves more than picking', m.stars['py.while'].p > a + 0.1, m.stars);
let g = [];
for (let i = 0; i < 5; i++) {
  M.learn(m, 'py.for', true, 'type', (T = m.stars['py.for'].due));
  g.push(m.stars['py.for'].gap);
}
ok(
  'asked later and later',
  g.every((x, i) => !i || x > g[i - 1]) && g[4] > 5 * M.MIN,
  g.map(x => x / DAY),
);
a = m.stars['py.if'];
for (let i = 0; i < 9; i++) M.learn(m, 'py.if', true, 'use', T + i * 1000);
ok('running the same thing nine times is one proof', m.stars['py.if'].n === 1);
M.learn(m, 'py.zip', true, 'shown', T);
ok('copying the answer proves little', m.stars['py.zip'].p < 0.35, m.stars['py.zip']);
const O = [...'abcdefghijklmnop'].map(x => 'py.' + x);
for (const k of [0, 3, 9, 16]) {
  m = M.mind();
  const A = [];
  let q;
  while ((q = M.place(m, O, A))) A.push([q, O.indexOf(q) < k]);
  M.placed(m, O, A, T);
  const known = O.filter(x => m.stars[x].p > 0.6).length;
  ok(
    `the first check finds level ${k} with ${A.length} questions`,
    Math.abs(known - Math.max(0, k - 1)) <= 1 && A.length <= 7,
    [known, A],
  );
}
m = M.mind();
for (const x of O.slice(0, 5)) {
  M.learn(m, x, true, 'write', T);
  m.stars[x].due = T;
}
m.traps.eq = { hits: [{ at: T, line: 'a' }], slips: [], state: 'weak', step: 0, due: T, star: O[0] };
L = M.session(m, O, T, []);
ok(
  'five minutes: weak spot, recall, something new',
  L[0].do === 'trap' && L.filter(x => x.do === 'recall').length === 2 && L.at(-1).do === 'lesson',
  L,
);
let f = M.now_({ p: 0.9, at: T, gap: DAY }, T + 40 * DAY);
ok('what is not used fades', f < 0.3 && f > 0.1, f);
ok('survives being saved', M.level(M.mind(JSON.parse(JSON.stringify(m))), O[0], T) >= 1);
console.log(bad ? 'FAILED ' + bad : 'all good');
process.exit(bad ? 1 : 0);
