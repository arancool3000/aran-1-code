// Every Python exercise is really run: the right answer must be right, the broken code must be wrong. node test_lessons.js
const fs = require('fs'),
  vm = require('vm'),
  cp = require('child_process'),
  os = require('os'),
  path = require('path');
const X = { module: undefined, console, Math };
vm.createContext(X);
vm.runInContext(
  ['learn.js', 'lessons.js', 'traps.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') +
    '\nthis.O={TEACH,TRAPS,STARS,R,pyError,webErrors,jsError,near,LINE,QUESTS}',
  X,
);
const O = X.O;
let bad = 0,
  n = 0;
const fail = (k, ...a) => {
  bad++;
  console.log('FAIL', k, ...a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))));
};
const D = fs.mkdtempSync(os.tmpdir() + '/les');
let jobs = [];
const add = (k, c, say, cb) => {
  const f = `${D}/${jobs.length}`;
  fs.mkdirSync(f);
  fs.writeFileSync(f + '/p.py', c);
  jobs.push({ k, f, say: (say || []).join('\n') + '\n', cb, c });
};
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const [k, l] of [
  ...Object.entries(O.TEACH),
  ...Object.entries(O.TRAPS).map(([k, t]) => ['trap ' + k, Object.assign({ trap: t.star }, t)]),
]) {
  const lang = l.trap ? l.trap.split('.')[0] : k.split('.')[0];
  if (l.demo && lang === 'py') add(k + ' demo', l.demo, [], (o, e) => e && fail(k, 'demo', e));
  l.g.forEach((g, i) => {
    for (let z = 0; z < 4; z++) {
      const d = g(O.R(rnd)),
        id = `${k} #${i + 1}`;
      n++;
      if (!d.why || !d.q) fail(id, 'no words');
      if (d.t === 'pick') {
        if (new Set(d.a).size !== 3) fail(id, 'answers');
        continue;
      }
      if (d.t === 'type' && lang === 'py') {
        add(id, d.c, d.say, (o, e) => {
          const w = d.cnt ? String(o.split(d.cnt).length - 1) : o.trim();
          (e || w !== d.a) && fail(id, d.c, 'said', w, 'wanted', d.a, e);
        });
        continue;
      }
      if (d.t === 'type' && lang === 'js') {
        let o = [];
        try {
          vm.runInNewContext(d.c, { console: { log: (...a) => o.push(a.join(' ')) } });
        } catch (e) {
          o = [String(e)];
        }
        if (o.join('\n') !== d.a) fail(id, d.c, o.join('\n'), d.a);
        continue;
      }
      if (lang === 'py') {
        add(id, d.sol, d.say, (o, e) => {
          if (!d.ok(d.sol, o) || e) fail(id, 'the answer is refused', d.sol, o, e);
        });
        add(id, d.c, d.say, (o, e) => {
          if (e === 'too long' && /forever|while/.test(k)) return;
          let r = false;
          try {
            r = !e && d.ok(d.c, o);
          } catch (x) {}
          if (r) fail(id, 'the start is already right', d.c);
          if (l.trap && d.t === 'fix' && e && !['typo'].includes(k.slice(5))) {
            const p = O.pyError(e, d.c);
            if (!p || p.kind !== k.slice(5)) fail(id, 'seen as', p && p.kind, e.trim().split('\n').pop());
          }
        });
      } else if (lang !== 'js') {
        if (!d.ok(d.sol, '')) fail(id, 'the answer is refused', d.sol);
        let r = false;
        try {
          r = d.ok(d.c, '');
        } catch (x) {}
        if (r) fail(id, 'the start is already right', d.c);
      } else {
        const go = c => {
          let o = [];
          const later = [];
          try {
            vm.runInNewContext(
              c,
              {
                console: { log: (...a) => o.push(a.join(' ')) },
                setTimeout: f => later.push(f),
                setInterval: f => later.push(f),
                clearInterval() {},
                document: {
                  querySelector: q =>
                    d.html && new RegExp(q[0] === '#' ? `id="${q.slice(1)}"` : '<' + q + '[ >]').test(d.html)
                      ? ((X.el = X.el || {}),
                        {
                          style: {},
                          textContent: />([^<]*)</.exec(d.html)[1],
                          addEventListener(t, f) {
                            f && later.push(f);
                          },
                        })
                      : null,
                },
              },
              { timeout: 500 },
            );
            later.forEach(f => f());
          } catch (e) {
            return 'ERR ' + e;
          }
          return o.join('\n');
        };
        if (d.after || d.before) continue;
        const o = go(d.sol);
        if (!d.ok(d.sol, o)) fail(id, 'the answer is refused', d.sol, o);
        const s = go(d.c);
        if (!s.startsWith('ERR') && d.ok(d.c, s)) fail(id, 'the start is already right', d.c);
      }
    }
  });
}
let i = 0,
  run = 0;
const PY =
  ['/opt/homebrew/bin/python3.12', '/usr/bin/python3'].filter(fs.existsSync)[process.env.OLD ? 1 : 0] || 'python3';
const more = () => {
  while (run < 8 && i < jobs.length) {
    const j = jobs[i++];
    run++;
    const p = cp.spawn(PY, ['p.py'], { cwd: j.f });
    let o = '',
      e = '',
      t = setTimeout(() => p.kill('SIGKILL'), 2500);
    p.stdout.on('data', x => {
      if (o.length < 1e4) o += x;
    });
    p.stderr.on('data', x => (e += x));
    p.on('close', (c, sg) => {
      clearTimeout(t);
      try {
        j.cb(o, sg ? 'too long' : e);
      } catch (x) {
        fail(j.k, 'test', String(x));
      }
      run--;
      if (i >= jobs.length && !run) end();
      else more();
    });
    p.stdin.on('error', () => {});
    p.stdin.end(j.say);
  }
};
const end = () => {
  fs.rmSync(D, { recursive: true });
  const W = [
    ['<h1>a', 'close'],
    ['<p>a</p></div>', 'close'],
    ['<a href="x>hi</a>', 'attrq'],
    ['<ul><li>a<li>b</ul>', ''],
    ['<h1>ok</h1><img src="a.png"><br>', ''],
    ['<div><p>a</div>', ''],
    ['<input disabled><p class=x>a</p>', ''],
  ];
  for (const [h, k] of W) {
    const r = O.webErrors(h, [], []);
    if ((r[0] || { kind: '' }).kind !== k) fail('html', h, r, k);
  }
  const C = [
    ['h1{color:red;}', ''],
    ['.card{color:red; &:hover{color:blue} .x{top:1px}}', ''],
    ['h1{\ncolor: red\nfont-size: 3px;\n}', 'semi'],
    ['h1{colr:red}', 'prop'],
    ['h1{font-size:30}', 'unit'],
    ['h1{color:red;\np{color:blue;}', 'brace'],
    ['@media (max-width:3px){ h1{color:red} }', ''],
    ['@keyframes a{from{top:0}to{top:9px}}', ''],
    [':root{--a:3}\nh1{color:var(--a);margin:0;line-height:1.5}', ''],
    ['a{background:url(data:image/png;base64,xx)}', ''],
  ];
  for (const [c, k] of C) {
    const r = O.webErrors('', [[c, 1]], []);
    if ((r[0] || { kind: '' }).kind !== k) fail('css', c, r, k);
  }
  const J = [
    ['if (x = 3) {}', 'jseq'],
    ['if (x === 3) {}', ''],
    ['if (x >= 3) {}', ''],
    ['b.addEventListener("click", go())', 'jscall'],
    ['b.addEventListener("click", () => go())', ''],
  ];
  for (const [c, k] of J) {
    const r = O.webErrors('', [], [[c, 1]]);
    if ((r[0] || { kind: '' }).kind !== k) fail('js', c, r, k);
  }
  const E = [
    ["ReferenceError: Can't find variable: scroe", 'let score = 1; score++', 'typo'],
    ["TypeError: null is not an object (evaluating 'b.textContent')", '', 'jsnull'],
    ['TypeError: Attempted to assign to readonly property.', '', 'jsconst'],
    ["SyntaxError: Unexpected token '}'", '', 'jsyntax'],
    ["ReferenceError: Can't find variable: zebra", 'let x=1', 'jsname'],
  ];
  for (const [t, c, k] of E) {
    const r = O.jsError(t, 1, c);
    if (r.kind !== k) fail('js said', t, r, k);
  }
  console.log(bad ? `FAILED ${bad}` : 'all good', n, 'exercises,', jobs.length, 'programs run with', PY);
  process.exit(bad ? 1 : 0);
};
more();
