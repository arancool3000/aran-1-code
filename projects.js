// Projects: a real thing, one small step at a time. Two are built in, Aran-1 plans any other.
const proj = () => {
  for (const q in QUESTS)
    if (S.quests && S.quests[q] && S.quests[q].file === cur) return { id: q, q: QUESTS[q], s: S.quests[q] };
  const m = (S.made || []).find(x => x.file === cur);
  return m ? { id: m.id, q: m, s: m, own: true } : null;
};
async function startQuest(id) {
  if (S.side) side(S.side);
  S.quests = S.quests || {};
  const q = QUESTS[id];
  if (!S.quests[id]) {
    let f = q.file,
      i = 2;
    while (files.some(x => x.name === f)) f = q.file.replace('.', `-${i++}.`);
    try {
      await api('/write', { name: f, text: q.start, fresh: true });
    } catch (e) {
      return toast(e.message);
    }
    S.quests[id] = { i: 0, file: f, shown: {} };
    await list();
  } else if (!files.some(x => x.name === S.quests[id].file)) {
    const f = S.quests[id].file;
    try {
      await api('/write', { name: f, text: '', fresh: true });
      S.quests[id].i = 0;
      await list();
    } catch (e) {
      return toast(e.message);
    }
  }
  return openFile(S.quests[id].file);
}
const starOf = (q, i) => {
  const id = q.steps[i][0];
  if (id.includes('.')) return id;
  if (q.lang === 'py') return 'py.' + id;
  const L =
    i < 3 || id === 'button' ? 'html' : ['let', 'find', 'click', 'tpl', 'jif', 'timer'].includes(id) ? 'js' : 'css';
  return star_[L + '.' + id] ? L + '.' + id : (ALL.find(s => s.id === id) || {}).key;
};
function quest() {
  const P = proj();
  drop('quest');
  if (!P) return;
  const { q, s } = P,
    n = q.steps.length,
    bar = `<div class="steps">${q.steps.map((_, i) => `<i class="${i < s.i ? 'y' : i === s.i ? 'n' : ''}"></i>`).join('')}</div>`;
  if (s.i >= n && s.growing) {
    card(
      'quest',
      `<div class="of"><span>${esc(q.name)}</span>${bar}</div><h2>You are faster than I am!</h2><p class="wait">I am planning the next step</p>`,
    );
    return;
  }
  if (s.i >= n) {
    card(
      'quest',
      `<div class="of"><span>${esc(q.name)}</span>${bar}</div><h2>You built all of it. It is yours now.</h2><p>Change anything. Ask me for the next idea, or make it look like nobody else's.</p><div class="row"><button class="key small" data-a="more">Give me a next idea</button></div>`,
      { more: () => askAi('What could I add to this next? Give me three small ideas, one line each, and no code.') },
    );
    return;
  }
  const st = q.steps[s.i],
    own = P.own,
    key = own ? null : starOf(q, s.i),
    S_ = key && star_[key],
    lv = key ? level(M, key, now()) : 2,
    t = own
      ? { do: st.do, nudge: st.nudge, shape: gaps(st.answer, q.lang), answer: st.answer }
      : { do: st[1], nudge: st[2], shape: st[3], answer: st[4] };
  const fresh = S_ && lv < 2;
  card(
    'quest',
    `<div class="of"><span>${esc(q.name)}</span>${bar}</div><h2>${inline(t.do)}</h2>${fresh ? `<div class="teach"><p><b>${esc(S_.name)}</b>: ${prose(TEACH[key].t[0])} ${prose(TEACH[key].t[1])}</p>${code_(S_.ex, S_.lang)}</div>` : ''}<p class="like">${prose(t.nudge)}</p><div class="more"></div><div class="row">${q.lang === 'py' || own ? `<button class="key small ok" data-a="check">${own ? 'Check me' : 'Run and check'}</button>` : ''}${key ? '<button class="key small ghosty" data-a="les">Full lesson</button>' : ''}<button class="key small ghosty" data-a="shape">Show the shape</button><button class="flat" data-a="answer">Show the answer</button>${own ? '' : '<button class="flat" data-a="mine" hidden>I did it my own way</button>'}</div>`,
    {
      check: c => (own ? judge(P, c) : go()),
      mine: c => judge(P, c),
      les: () => lesson(key),
      shape(c) {
        const h = $('.more', c);
        h.innerHTML =
          code_(t.shape, q.lang) +
          '<div class="row" style="margin:0 0 12px"><button class="flat">Put the shape in</button></div>';
        $('.flat', h).onclick = () => put(t.shape);
        c.scrollIntoView && h.scrollIntoView({ block: 'nearest' });
      },
      answer(c) {
        (s.shown = s.shown || {})[s.i] = 1;
        keep();
        const h = $('.more', c);
        h.innerHTML = code_(t.answer, q.lang);
        codeKeys(h);
        h.scrollIntoView({ block: 'nearest' });
      },
    },
  );
  if (!own && q.lang !== 'py') later('quest', 300, questWeb);
  if (!own) later('mine', 45000, myWay);
}
/** Nobody gets stuck because they solved it differently: after a while, or a run that was not recognised, there is a way on */
function myWay() {
  const b = cards.quest && $('[data-a=mine]', cards.quest);
  if (b) b.hidden = false;
}
function stepDone(P) {
  const { q, s } = P,
    key = P.own ? null : starOf(q, s.i),
    given = (s.shown || {})[s.i];
  if (key) {
    const a = level(M, key, now());
    learn(M, key, true, given ? 'shown' : 'write', now(), true);
    if (!given) star(M, key).own = 1;
    if (level(M, key, now()) > a && level(M, key, now()) > 1) backSky(document.body.dataset.lang);
  }
  s.i++;
  const c = cards.quest;
  if (c) sparkAt(c, TINT[document.body.dataset.lang], s.i >= q.steps.length && !s.growing ? 190 : 80);
  const end = s.i >= q.steps.length && !s.growing;
  if (end) {
    sparks(innerWidth * 0.3, innerHeight * 0.35, '#ffd447', 150);
    sparks(innerWidth * 0.6, innerHeight * 0.3, '#ff8261', 150);
  }
  bell(end ? 'star' : 'good');
  walk('happy');
  toast(end ? 'Finished! All of it, step by step.' : given ? 'Done. Next one.' : 'Done, all by yourself.');
  keep();
  later('nextq', 650, () => {
    if (proj() && proj().id === P.id) quest();
  });
  return true;
}
function questWeb() {
  const P = proj();
  if (!P || P.own || P.q.lang !== 'html' || P.s.i >= P.q.steps.length || ed.ghost) return;
  const h = ed.v;
  let d;
  if (webErrors(h, [], []).length) return;
  try {
    d = new DOMParser().parseFromString(h, 'text/html');
  } catch (e) {
    return;
  }
  try {
    if (P.q.steps[P.s.i][5](d, styles(h), scripts(h)) && !errs.length) stepDone(P);
  } catch (e) {}
}
function questRun(c, o) {
  const P = proj();
  if (!P || P.own || P.q.lang !== 'py' || P.s.i >= P.q.steps.length) return;
  let ok = false;
  try {
    ok = P.q.steps[P.s.i][5](c, o);
  } catch (e) {}
  if (ok) stepDone(P);
  else if (cards.quest && !$('.notyet', cards.quest)) {
    const p = document.createElement('p');
    p.className = 'notyet';
    p.style.color = 'var(--warm)';
    p.textContent = 'It runs! But this step is not there yet.';
    $('.more', cards.quest).before(p);
  } else myWay();
}
/** Aran-1 looks at your way of doing it. Right is right, also when it is not my way */
async function judge(P, c) {
  const h = $('.more', c),
    st = P.q.steps[P.s.i],
    own = P.own;
  if (!ed.v.trim()) {
    h.innerHTML = '<p style="color:var(--warm)">There is nothing here yet. Type something first.</p>';
    return;
  }
  h.innerHTML = '<p class="wait">I am looking</p>';
  if (P.q.lang === 'py') {
    open[cur] = ed.v;
    await saveNow();
  }
  try {
    const t = await think({
      kind: 'check',
      name: cur,
      code: ed.v,
      step: own ? st.do + '\nOne way to do it:\n' + st.answer : st[1] + '\nOne way to do it:\n' + st[4],
    });
    if (t == null) return;
    const L = ((/LINE:\s*`?(.*?)`?\s*$/m.exec(t) || [])[1] || '').trim(),
      real = L && L !== 'NONE' && ed.v.replace(/\s/g, '').includes(L.replace(/\s/g, ''));
    if (/VERDICT:\W*YES/.test(t) && real) stepDone(P);
    else {
      const m = ((/MISSING:\s*(.*)/.exec(t) || [])[1] || '').trim();
      h.innerHTML = `<p style="color:var(--warm)">${inline(/^(none)?\.?$/i.test(m) ? 'I cannot find the line that does this yet.' : m)}</p><button class="flat">It works, go on</button>`;
      $('.flat', h).onclick = () => stepDone(P);
    }
  } catch (e) {
    h.innerHTML = `<p>${esc(e.message)}</p><button class="flat">Go on</button>`;
    $('.flat', h).onclick = () => stepDone(P);
  }
}
const steps_ = (t, all) => {
  const P = t.split(/^##\s+/m).slice(1);
  return P.slice(0, all ? undefined : -1)
    .map(x => {
      const c = (/```\w*\n([\s\S]*?)```/.exec(x) || [])[1];
      return {
        do: x
          .split('\n')[0]
          .replace(/^(?:step\s*)?\d+[.):]\s*/i, '')
          .replace(/^\*+|\*+$/g, '')
          .trim(),
        nudge: (/HINT:\s*([\s\S]*?)(?=\n\s*```|$)/.exec(x) || [])[1]?.trim() || '',
        answer: (c || '').replace(/\s+$/, ''),
      };
    })
    .filter(x => x.do && x.answer.trim());
};
/** The same code with gaps: one thing to think about in each line */
function gaps(code, lang) {
  const l = lang === 'html' ? 'html' : lang;
  return code
    .split('\n')
    .map(L => {
      if (L.trim().length < 7 || /^\s*(#|\/\/|<!--|\/\*)/.test(L)) return L;
      const T = tokens(
        /^\s*</.test(L)
          ? 'html'
          : lang === 'html'
            ? /[\w-]+\s*:\s*[^;]+;|^\s*[.#\w][^(]*\{\s*$/.test(L) && !/[=(]/.test(L)
              ? 'css'
              : 'js'
            : l,
        L,
      );
      let best = -1,
        w = 0;
      T.forEach(([k, t], i) => {
        const v =
          {
            num: 5,
            col: 5,
            str: t.length > 3 ? 4 : 0,
            fn: 3.5,
            lit: 3,
            id: 2,
            txt: /\w{3,}/.test(t) ? 2.5 : 0,
            tag: 1.5,
            attr: 1.5,
          }[k] || 0;
        if (v && v >= w) {
          w = v;
          best = i;
        }
      });
      if (best < 0) return L;
      const t = T[best][1];
      T[best] = ['', T[best][0] === 'str' ? t[0] + '____' + t.slice(-1) : /^\s/.test(t) ? ' ____' : '____'];
      return T.map(x => x[1]).join('');
    })
    .join('\n');
}
/** "a game where you catch falling stars with the mouse" -> "catch-falling-stars" */
function shortName(wish) {
  const all = wish.toLowerCase().match(/[a-z0-9]+/g) || [],
    some = all.filter(
      w =>
        !/^(a|an|the|make|me|my|i|you|where|that|which|who|with|and|or|of|in|on|to|for|it|is|can|want|please|some|from|by|your)$/.test(
          w,
        ),
    ),
    best = some.filter(w => !/^(game|app|page|website|site|program|simple|small|little|tiny|cool|web)$/.test(w));
  return (best.length > 1 ? best : some.length ? some : all).slice(0, 3).join('-') || 'project';
}
/** Anything you can think of, cut into steps you write yourself. You start with the first step while the rest is still being planned */
let planner = null;
async function make(wish, lang) {
  const note = t => {
    $$('.made').forEach(b => (b.textContent = t));
  };
  if (planner) return note('One plan at a time. The last one is still growing.');
  note('Aran-1 is thinking. Your first step comes in about half a minute.');
  $$('[data-make]').forEach(b => (b.disabled = true));
  let P = null,
    n = 0;
  const grow = async (t, all) => {
    const st = steps_(t, all);
    if (st.length <= n) return;
    n = st.length;
    if (!P) {
      const base = shortName(wish);
      let f = `${base}.${lang}`,
        i = 2;
      while (files.some(x => x.name === f)) f = `${base}-${i++}.${lang}`;
      P = {
        id: 'm' + Date.now(),
        name: cap(wish.length > 34 ? wish.slice(0, 34).replace(/\s+\S*$/, '') + ' …' : wish),
        file: f,
        lang,
        steps: st,
        i: 0,
        shown: {},
        wish,
        growing: 1,
      };
      (S.made = S.made || []).unshift(P);
      S.made = S.made.slice(0, 20);
      await api('/write', { name: f, text: '', fresh: true });
      await list();
      await openFile(f);
      if (S.side) side(S.side); // room for the code
      toast('Your first step is here. I plan the rest while you type.');
    } else {
      const was = P.steps.length;
      P.steps = st;
      if (cur === P.file && (P.i >= was || cards.quest)) {
        const bar = $('.steps', cards.quest || document.createElement('i'));
        if (P.i >= was) quest();
        else if (bar)
          bar.innerHTML = st.map((_, i) => `<i class="${i < P.i ? 'y' : i === P.i ? 'n' : ''}"></i>`).join('');
      }
    }
    keep();
  };
  let q = Promise.resolve();
  planner = new AbortController();
  try {
    const t = await think(
      {
        kind: 'plan',
        text: `${who()}The project: ${wish}\nLanguage: ${lang === 'py' ? 'Python, one .py file, only the standard library, in the console' : 'one .html file with CSS in <style> and JavaScript in <script>'}`,
      },
      (t, note_) => {
        if (note_) return note(note_);
        q = q.then(() => grow(t));
      },
      planner,
    );
    await q;
    if (t != null) await grow(t, true);
    if (!P) throw new Error('The plan did not work out. Say it a little differently?');
  } catch (e) {
    P ? toast('The rest of the plan got lost. You can ask for the next idea at the end.') : note(e.message);
  } finally {
    planner = null;
    if (P) {
      delete P.growing;
      keep();
      if (cur === P.file && P.i >= P.steps.length) quest();
    }
    $$('[data-make]').forEach(b => (b.disabled = false));
  }
}
