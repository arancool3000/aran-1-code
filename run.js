// Running: the live page, programs in the console, slow motion.
function stageOff() {
  $('#page').hidden = $('#console').hidden = $('#film').hidden = $('#log').hidden = true;
  stopFilm();
}
const show = k => {
  for (const x of ['page', 'console', 'film']) $('#' + x).hidden = x !== k;
  $('#out').hidden = k !== 'page' || !native;
  if (k !== 'page') $('#log').hidden = true;
};
function emptyStage(t) {
  let e = $('.empty', $('#console'));
  if (!e) {
    e = document.createElement('div');
    e.className = 'empty';
    $('#console').appendChild(e);
  }
  e.innerHTML = critter('') + `<span>${t}</span>`;
}
async function stage(force) {
  stopFilm();
  const k = kind(cur);
  if (k === 'py') {
    show('console');
    if (last.name !== cur && !run) {
      con.clear();
      emptyStage('Press Run, or ⌘R.');
    }
    return;
  }
  if (k === 'txt') {
    show('console');
    con.clear();
    emptyStage('Just text.');
    return;
  }
  let n = cur,
    h = open[cur];
  if (k !== 'html') {
    const d = cur.includes('/') ? cur.slice(0, cur.lastIndexOf('/') + 1) : '',
      b = cur.slice(d.length),
      H = files.filter(f => kind(f.name) === 'html' && f.name.startsWith(d) && f.open);
    n = '';
    for (const f of H) {
      const t =
        open[f.name] != null ? open[f.name] : (await api('/read', { name: f.name }).catch(() => ({ text: '' }))).text;
      if (wants(t).includes(b) || (H.length === 1 && !n && wants(t).includes(b))) {
        n = f.name;
        h = t;
        break;
      }
    }
    if (!n) {
      n = d + '(test).html';
      h =
        k === 'js'
          ? `<body><script src="${esc(b)}"></script></body>`
          : `<link rel="stylesheet" href="${esc(b)}"><h1>A title</h1><p>Some text, and <a href="#">a link</a>.</p><button>A button</button><ul><li>One</li><li>Two</li></ul><div class="card">class="card"</div>`;
    }
  }
  const w = cur,
    W = wants(h);
  let parts = {};
  if (W.length) {
    const q = n + W.join();
    if (T.partsFor !== q || force) {
      parts = (await api('/parts', { name: n, want: W }).catch(() => ({ parts: {} }))).parts;
      T.parts = parts;
      T.partsFor = q;
    } else parts = T.parts;
    const css = Object.keys(parts).filter(x => /\.css$/i.test(x) && parts[x].text);
    const more = [...new Set(css.flatMap(x => wants(parts[x].text)))].filter(x => !parts[x]);
    if (more.length)
      Object.assign(parts, (await api('/parts', { name: n, want: more }).catch(() => ({ parts: {} }))).parts);
  }
  if (w !== cur) return;
  show('page');
  T.pageOf = n;
  if (page.show(n, h, parts, open, TINT[k], force)) {
    errs = [];
    $('#log').hidden = true;
    $('#log').textContent = '';
  }
}
function onPage(k, d, r) {
  if (k === 'log') {
    const l = $('#log');
    l.hidden = false;
    const x = document.createElement('div');
    x.className = d.level;
    x.textContent = d.text;
    l.appendChild(x);
    while (l.childNodes.length > 400) l.firstChild.remove();
    l.scrollTop = 1e9;
  }
  if (k === 'err' && r) {
    const at = d.line ? r.map(d.line) : { file: cur, line: 0 };
    if (errs.length < 4) errs.push(jsError(d.text, at.line, r.js.map(x => x[0]).join('\n'), at.file));
    later('trouble', Math.max(250, 1300 - (Date.now() - (T.typed || 0))), check);
  }
  if (k === 'ready') later('trouble', Math.max(400, 1300 - (Date.now() - (T.typed || 0))), check);
  if (k === 'pick' && r) {
    const at = r.map(d.line);
    wand(false);
    const go = () => {
      ed.goto(d.line, 0, 999);
      toast('Line ' + d.line);
    };
    T.pageOf !== cur ? openFile(T.pageOf).then(go) : go();
  }
  if (k === 'go') {
    if (/^https?:/i.test(d.href)) outside(d.href);
    else {
      const b = (T.pageOf || '').includes('/') ? T.pageOf.slice(0, T.pageOf.lastIndexOf('/') + 1) : '';
      const n = b + d.href.split(/[?#]/)[0];
      files.some(f => f.name === n) ? openFile(n) : toast(`There is no file called ${d.href} here.`);
    }
  }
  if (k === 'key') d.key === 'r' ? go() : saveNow();
}
const outside = u => (native ? native.postMessage({ do: 'open', url: u }) : window.open(u, '_blank', 'noopener'));
function wand(on) {
  wandOn = on;
  page.wand = on;
  $('#wand').classList.toggle('down', on);
  page.say({ do: 'wand', on });
  if (on) toast('Now click something on your page.');
}

// ---- run
function runKey() {
  const b = $('#run');
  b.classList.toggle('stop', !!run);
  $('span', b).textContent = run ? 'Stop' : 'Run';
}
async function go() {
  if (!cur) return;
  const k = kind(cur);
  if (k === 'txt') return;
  if (run) return stop(true);
  open[cur] = ed.v;
  await saveNow();
  if (k !== 'py') {
    T.partsFor = '';
    await stage(true);
    bell('tick');
    return;
  }
  stopFilm();
  show('console');
  con.clear();
  const e = $('.empty', $('#console'));
  e && e.remove();
  const n = cur,
    code = ed.v,
    r = (run = { name: n, code, said: [], out: '', t: Date.now(), seed: Math.floor(Math.random() * 1e9) });
  last = { name: n, said: r.said, seed: r.seed };
  HAPPENED = null;
  ed.mark({});
  runKey();
  bell('tick');
  try {
    r.id = (await api('/run', { name: n, seed: r.seed })).id;
  } catch (x) {
    run = null;
    runKey();
    return toast(x.message);
  }
  con.ask();
  con.focus();
  let at = 0,
    end;
  while (run === r) {
    let q;
    try {
      q = await api('/hear', { id: r.id, at });
    } catch (x) {
      break;
    }
    if (q.text) {
      r.out += q.text;
      if (r.out.length > 60000) r.out = r.out.slice(-50000);
      con.add(q.text.replace(/File "[^"]*\//g, 'File "'));
    }
    at = q.at;
    if (q.done) {
      end = q;
      break;
    }
  }
  con.quiet();
  if (run === r) {
    run = null;
    runKey();
  }
  if (end && !r.stopped) finished(r, end);
}
function stop(byHand) {
  const r = run;
  if (!r) return;
  r.stopped = true;
  run = null;
  runKey();
  con.quiet();
  api('/stop', { id: r.id }).catch(() => {});
  con.line('You stopped it.');
  if (
    byHand &&
    Date.now() - r.t > 2500 &&
    /\bwhile\b/.test(r.code) &&
    (!/input\s*\(/.test(r.code) || r.out.length > 20000)
  ) {
    const i = r.code.split('\n').findIndex(x => /^\s*while\b/.test(x)) + 1;
    wrong({
      kind: 'forever',
      head: 'This loop never ended by itself.',
      more: 'Is that what you wanted? If not: which line makes the answer of while become no?',
      line: i,
      raw: 'endless loop',
    });
  }
  ed.t.focus({ preventScroll: true });
}
function finished(r, end) {
  if (end.code === 0) {
    con.line(
      `Done in ${end.time < 1 ? Math.max(1, Math.round(end.time * 1000)) + ' ms' : end.time.toFixed(1) + ' s'}.`,
      'good',
    );
    M.runs = (M.runs || 0) + 1;
    walk('happy');
    right();
    proofs('py', r.code);
    questRun(r.code, r.out);
    replay(r, end);
    idle();
  } else {
    const p = pyError(r.out, r.code);
    con.line(p ? 'It stopped with an error. I explain it below.' : `It ended (${end.code}).`, 'bad');
    if (p) wrong(p, r.out);
  }
  keep();
  ed.t.focus({ preventScroll: true });
}
/** Lines you typed yourself that really ran: proof that you can use these ideas */
function proofs(l, code) {
  const t = [...ed.typed].filter(x => code.includes(x)).join('\n');
  ed.typed.clear();
  if (!t.trim()) return;
  const L =
    l === 'html'
      ? [
          ['html', t],
          ['css', t],
          ['js', t],
        ]
      : [[l, t]];
  for (const [k, c] of L)
    for (const id in SEEN[k])
      if (SEEN[k][id].test(c)) {
        if (l === 'html' && k !== 'html') {
          const z = k === 'css' ? styles(code) : scripts(code);
          if (!SEEN[k][id].test(z)) continue;
        }
        const key = k + '.' + id,
          a = level(M, key, now());
        learn(M, key, true, 'use', now());
        clean(M, key, now());
        if (level(M, key, now()) > a) lit(key);
      }
  keep();
}
const styles = h =>
    [...h.matchAll(/<style\b[^>]*>([\s\S]*?)(<\/style>|$)/gi)].map(m => m[1]).join('\n') +
    Object.values(T.parts || {})
      .filter(p => /\.css$/.test(p.file || ''))
      .map(p => (open[p.file] != null ? open[p.file] : p.text))
      .join('\n'),
  scripts = h =>
    [...h.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)(<\/script>|$)/gi)].map(m => m[1]).join('\n') +
    Object.values(T.parts || {})
      .filter(p => /\.js$/.test(p.file || ''))
      .map(p => (open[p.file] != null ? open[p.file] : p.text))
      .join('\n');
function lit(key) {
  const s = star_[key],
    l = level(M, key, now());
  if (l < 2) return;
  toast(l === 3 ? `${s.name}: you have it. A golden star.` : `${s.name}: a star lights up.`);
  const b = $('[data-side=sky]');
  sparkAt(b, TINT[s.lang], l === 3 ? 110 : 60);
  bell('star');
  backSky(document.body.dataset.lang);
}

// ---- what every line really did. The little one tells it
let HAPPENED = null;
const HARMLESS =
  /^(random|math|time|string|datetime|collections|itertools|functools|statistics|textwrap|re|json|dataclasses|enum)$/;
/** Only a program that touches nothing outside may quietly run a second time */
function mayReplay(code) {
  const wants = [...code.matchAll(/^\s*(?:import|from)\s+([\w., ]+)/gm)].flatMap(m =>
    m[1]
      .split(/\bimport\b/)[0]
      .split(',')
      .map(x => x.trim().split(/[ .]/)[0]),
  );
  return wants.every(x => HARMLESS.test(x)) && !/\b(open|exec|eval|compile|__import__|breakpoint)\s*\(/.test(code);
}
/** A value, short enough to stand next to a line */
function brief(v) {
  if (v.k === 'list' || v.k === 'tuple') return `[${v.v.slice(0, 3).map(brief).join(', ')}${v.n > 3 ? ', …' : ''}]`;
  if (v.k === 'dict')
    return `{${v.v
      .slice(0, 2)
      .map(([k, x]) => `${k}: ${brief(x)}`)
      .join(', ')}${v.n > 2 ? ', …' : ''}}`;
  if (v.k === 'thing') return v.c;
  const t = Array.isArray(v.v) ? '[…]' : String(v.v);
  return t.length > 16 ? t.slice(0, 15) + '…' : t;
}
/** From the film: for each line how often it ran, and what it changed */
function whatHappened(f) {
  const L = {};
  let all = {};
  f.steps.forEach((s, i) => {
    all = { ...all, ...s.g };
    if (s.e !== 'line') return;
    const o = L[s.l] || (L[s.l] = { times: 0, names: {} }),
      next = f.steps.slice(i + 1).find(x => x.d <= s.d),
      add = (k, v) => (o.names[k] = o.names[k] || []).push(brief(v));
    o.times++;
    if (s.f) {
      if (next && next.f === s.f && next.v)
        for (const k in next.v) if (JSON.stringify(next.v[k]) !== JSON.stringify((s.v || {})[k])) add(k, next.v[k]);
    } else {
      // everything that changed until this level goes on, also inside the functions it called
      const to = next ? f.steps.indexOf(next) : f.steps.length,
        now_ = {};
      for (let j = i + 1; j <= Math.min(to, f.steps.length - 1); j++) Object.assign(now_, f.steps[j].g);
      if (!next) for (const k in f.end) if (JSON.stringify(f.end[k]) !== JSON.stringify(all[k])) now_[k] = f.end[k];
      for (const k in now_) if (JSON.stringify(now_[k]) !== JSON.stringify(all[k])) add(k, now_[k]);
    }
  });
  return L;
}
async function replay(r, end) {
  if (end.time > 2 || r.out.length > 30000 || !mayReplay(r.code)) return;
  let f;
  try {
    f = await api('/film', { name: r.name, answers: r.said, seed: r.seed });
  } catch (e) {
    return;
  }
  if (cur !== r.name || ed.v !== r.code || f.err || f.full || f.plain.trim() !== r.out.trim()) return; // only the truth
  HAPPENED = { code: r.code, L: whatHappened(f) };
  ed.moved(true);
}
/** "hit was 4, 2, 6 …" or "happened 8 times" */
function valuesOf(n) {
  const o = HAPPENED && HAPPENED.code === ed.v && HAPPENED.L[n];
  if (!o) return '';
  const k = Object.keys(o.names).pop();
  if (k) {
    const v = o.names[k];
    return `${k} was ${v.slice(0, 5).join(', ')}${v.length > 5 ? ' …' : ''}`;
  }
  return o.times > 1 ? `happened ${o.times} times` : '';
}

// ---- slow motion. While it plays, the little one walks through your program
let filmLine = 0;
async function slow() {
  if (kind(cur) !== 'py') return;
  if (run) stop();
  open[cur] = ed.v;
  await saveNow();
  const b = $('#slow');
  b.disabled = true;
  try {
    const f = await api('/film', {
      name: cur,
      answers: last.name === cur ? last.said : (S.said || {})[cur] || [],
      seed: last.name === cur ? last.seed : 1,
    });
    if (!f.steps.length && f.err && f.err !== 'wait') {
      const p = pyError(f.err.t + (f.err.l ? `\nFile "x", line ${f.err.l}\n${f.err.t}` : ''), ed.v);
      show('console');
      con.clear();
      con.line(f.err.t, 'bad');
      if (p) wrong(Object.assign(p, { line: f.err.l || p.line }));
      return;
    }
    show('film');
    film.start(f, ed.v);
    ed.in.focus();
  } catch (e) {
    toast(e.message);
  } finally {
    b.disabled = false;
  }
}
function stopFilm() {
  if (film) {
    film.stop();
  }
  if (!ed) return;
  const was = filmLine;
  filmLine = 0;
  if (Object.values(ed.marks).some(m => m.cls === 'filmed')) ed.mark({});
  else if (was) ed.moved(true);
}
