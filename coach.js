// The coach below the page: mistakes in plain words, one-offs and weak spots, smarter ways, cards.
function wrong(p, out) {
  const same = trouble && trouble.kind === p.kind && trouble.line === p.line && trouble.head === p.head;
  trouble = p;
  if (M.open && M.open.kind !== p.kind) settle();
  if (p.kind && TRAPS[p.kind]) {
    if (M.open && M.open.kind === p.kind) M.open.tries++;
    trip(M, p.kind, TRAPS[p.kind].star, p.file && p.file !== cur ? '' : ed.text(p.line), now(), p.typo);
  }
  ed.mark(p.line && (!p.file || p.file === cur) ? { [p.line]: { cls: 'err', title: p.head } } : {});
  if (same) return;
  bell('oops');
  const l = p.line ? ed.text(p.line) : '',
    k = ed.zone(ed.v.slice(0, ed.at(p.line || 1))),
    t = p.kind && M.traps[p.kind],
    w = t && t.state === 'weak',
    tool = (/No module named '(\w+)/.exec(p.raw || '') || [])[1],
    get = (about.tools || []).includes(tool) ? tool : '';
  card(
    'err',
    `<div class="of">${critter('oops').replace('class="cr', 'style="width:22px" class="cr')}<span>${p.line ? `Line ${p.line}` : 'Something is wrong'}${w ? ' · one of your weak spots' : ''}</span></div><h2>${prose(p.head)}</h2>${l.trim() && (!p.file || p.file === cur) ? code_(l.trim(), k === 'txt' ? 'py' : k) : ''}<p>${prose(p.more || '')}</p><div class="ai"></div><div class="row">${get ? `<button class="key small" data-a="get">Get ${get}</button>` : ''}${p.line ? `<button class="key small ${get ? 'ghosty' : ''}" data-a="line">Go there</button>` : ''}<button class="key small ghosty" data-a="why">Explain more</button>${p.kind && TRAPS[p.kind].g.length ? '<button class="key small ghosty" data-a="drill">Practise this</button>' : ''}<button class="flat" data-a="fix">Show me the fix</button></div>`,
    {
      async get(c, b) {
        b.disabled = true;
        b.textContent = 'Getting it …';
        $('.ai', c).innerHTML =
          '<p class="wait">It comes from pypi.org, where Python tools live. This can take a minute</p>';
        try {
          await api('/tool', { name: get });
          M.open = null;
          toast(`${get} is ready.`);
          bell('good');
          go();
        } catch (e) {
          $('.ai', c).innerHTML = `<p>${esc(e.message)}</p>`;
          b.disabled = false;
          b.textContent = 'Try again';
        }
      },
      line() {
        p.file && p.file !== cur ? openFile(p.file).then(() => ed.goto(p.line, 99)) : ed.goto(p.line, 99);
      },
      why(c) {
        helped(M);
        say_ai(c, { kind: 'why', error: (out || p.raw || p.head).slice(-1500) });
      },
      fix(c) {
        helped(M);
        say_ai(c, {
          kind: 'show',
          error: (out || p.raw || p.head).slice(-1500),
          text: 'Show how to repair this. Change as little as possible.',
        });
      },
      drill() {
        helped(M);
        drillTrap(p.kind);
      },
    },
  );
}
/** The trouble is over: was it a one-off or a weak spot? */
function settle() {
  const r = solved(M, now());
  keep();
  if (!r) return;
  const t = TRAPS[r.kind];
  if (r.slip) toast(`Fixed. That was a one-off, so I do not count it.`);
  else if (r.fresh) {
    card(
      'note',
      `<div class="of"><span>I noticed something</span><b class="x" data-a="x">×</b></div><h2>This keeps coming back: ${esc(t.name)}.</h2><p>${prose(t.why)}</p><div class="row"><button class="key small" data-a="do">Fix it for good, 1 minute</button><button class="flat" data-a="slip">It was only a slip</button></div>`,
      {
        x() {
          drop('note');
        },
        do() {
          drop('note');
          drillTrap(r.kind);
        },
        slip() {
          forgive(M, r.kind);
          keep();
          drop('note');
          toast('All right, I forget it.');
          dot();
        },
      },
    );
  } else toast('Fixed. Well done.');
  dot();
  if (S.side === 'learn') side('learn', true);
}
function right() {
  ed.mark({});
  if (trouble) {
    trouble = null;
    drop('err');
    ed.moved(true);
    if (M.open) settle();
    return true;
  }
  if (M.open) settle();
}
/** HTML, CSS and JavaScript: looked at whenever you stop typing for a moment */
function check() {
  const k = kind(cur);
  if (!['html', 'css', 'js'].includes(k) || ed.ghost) return;
  const c = ed.v,
    css = [],
    js = [];
  if (k === 'html') {
    for (const m of c.matchAll(/(<style\b[^>]*>)([\s\S]*?)(<\/style>|$)/gi))
      css.push([m[2], lineAt(c, m.index + m[1].length), cur]);
    for (const m of c.matchAll(/(<script\b(?![^>]*\bsrc=)[^>]*>)([\s\S]*?)(<\/script>|$)/gi))
      js.push([m[2], lineAt(c, m.index + m[1].length), cur]);
  } else (k === 'css' ? css : js).push([c, 1, cur]);
  let doc = null;
  try {
    doc = new DOMParser().parseFromString(k === 'html' ? c : page.cur ? page.cur.page : '', 'text/html');
  } catch (e) {}
  const E = webErrors(k === 'html' ? c : '', css, js, { doc }),
    n = ed.line,
    still = Date.now() - (T.typed || 0) > 4500;
  const all = [...E, ...errs],
    e =
      (trouble && all.find(x => x.kind === trouble.kind && x.head === trouble.head)) ||
      all.find(x => x.line !== n || (x.file && x.file !== cur) || still || !T.typed);
  if (e) wrong(e);
  else if (all.length) later('trouble', 1500, check);
  else {
    right();
    if (ed.typed.size && Date.now() - (T.typed || 0) > 1200) proofs(k, c);
  }
  if (!trouble) tips();
}
/** Your own code, and a smarter way. It goes away by itself when you do it */
function tips() {
  const k = kind(cur);
  if (!TIPS[k] || trouble || ed.ghost) return;
  const c = ed.v,
    A =
      k === 'html'
        ? [
            ['html', c],
            ['css', styles(c)],
            ['js', scripts(c)],
          ]
        : [[k, c]];
  if (tip) {
    if (!tip.re.test(tip.l === 'css' ? styles(c) || c : tip.l === 'js' && k === 'html' ? scripts(c) : c)) {
      const s = tip.star;
      drop('tip');
      tip = null;
      if (s) {
        learn(M, s, true, 'write', now());
        toast('You made it smarter.');
        bell('good');
        sparkAt($('#edit'), TINT[star_[s].lang], 60);
        keep();
      }
    }
    return;
  }
  for (const [l, t] of A)
    for (let i = 0; i < TIPS[l].length; i++) {
      const [re, f] = TIPS[l][i],
        id = l + i;
      if ((l === 'html' && i === 2) || (S.tips || {})[cur + id]) continue;
      const m = re.exec(t);
      if (!m) continue;
      const r = f(m, t);
      if (!r) continue;
      const key = l + '.' + r[0];
      tip = { re, l, star: star_[key] ? key : null };
      const s = star_[key];
      card(
        'tip',
        `<div class="of"><span>This could be smarter</span><b class="x" data-a="x">×</b></div><h2>${prose(r[1])}</h2>${code_(r[2], l)}${r[3] ? `<p class="like">${inline(r[3])}</p>` : ''}<div class="row">${s && TEACH[key] ? '<button class="key small ghosty" data-a="les">Teach me this</button>' : ''}<button class="flat" data-a="x">Leave it</button></div>`,
        {
          x() {
            (S.tips = S.tips || {})[cur + id] = 1;
            tip = null;
            drop('tip');
            keep();
          },
          les() {
            lesson(key);
          },
        },
      );
      return;
    }
}

// ---- the coach: cards
const ORDER_ = ['err', 'ask', 'note', 'quest', 'tip', 'idle'],
  cards = {};
function card(slot, html, acts) {
  let e = cards[slot];
  if (e) e.remove();
  e = document.createElement('section');
  e.className = 'card ' + (slot === 'err' ? 'err' : '');
  e.dataset.slot = slot;
  e.innerHTML = html;
  cards[slot] = e;
  const C = $('#cards'),
    after = ORDER_.slice(ORDER_.indexOf(slot) + 1)
      .map(s => cards[s])
      .find(x => x && x.parentNode);
  C.insertBefore(e, after || null);
  e.onclick = q => {
    const b = q.target.closest('[data-a]');
    if (b && acts && acts[b.dataset.a]) acts[b.dataset.a](e, b);
  };
  if (['err', 'ask', 'note'].includes(slot)) C.scrollTop = 0;
  if (slot !== 'idle') drop('idle');
  return e;
}
function drop(s) {
  if (cards[s]) {
    cards[s].remove();
    delete cards[s];
  }
  if (s !== 'idle' && !Object.keys(cards).length) later('idle', 50, idle);
}
const dropAll = () => {
  for (const s in cards) {
    cards[s].remove();
    delete cards[s];
  }
};
/** Every marked line in plain words, straight away and without an AI */
function lineByLine(part) {
  const at = ed.t.selectionStart,
    L = part.split('\n').filter(l => l.trim());
  if (L.length > 8) return '';
  let i = 0;
  const say = L.map(l => {
    i = part.indexOf(l, i);
    const z = ed.zone(ed.v.slice(0, at + i + /^\s*/.exec(l)[0].length)),
      w = inWords(z, l.trim());
    i += l.length;
    return w ? `<p>${L.length > 1 ? `<code class="in">${esc(short(l, 30))}</code> ` : ''}${esc(cap(w))}.</p>` : '';
  });
  return say.join('');
}
/** Checked facts that fit the question. They are shown at once, and the AI builds its answer on them */
function known(b) {
  if (b.kind === 'show') return '';
  const f = facts_(b);
  return f.length ? `Checked facts. They are true, build your answer on them:\n- ${f.join('\n- ')}\n\n` : '';
}
function facts_(b) {
  const z = ed.zone(ed.v.slice(0, ed.at(ed.line))),
    page_ = ['html', 'css', 'js'],
    langs = z === 'py' ? ['py'] : kind(cur) === 'html' ? [z, ...page_.filter(x => x !== z)] : [z],
    none = ''; // not the line of the cursor: it may be about something else
  return factsFor(langs, b.text, b.part || b.error, none);
}
async function say_ai(c, b) {
  const h = $('.ai', c);
  h.innerHTML = '<p class="wait"></p>';
  const k = kind(cur),
    z = ed.zone(ed.v.slice(0, ed.at(ed.line)));
  try {
    const t = await think({ name: cur, code: ed.v, ...b, text: known(b) + who() + (b.text || '') }, (t, note) => {
      if (note) return (h.innerHTML = `<p class="wait">${esc(note)}</p>`);
      h.innerHTML = md(t, z === 'txt' ? k : z);
      h.lastElementChild && h.lastElementChild.classList.add('wait');
    });
    if (t == null) return;
    h.innerHTML = md(t, z === 'txt' ? k : z);
    codeKeys(h, b.kind === 'show');
    return t;
  } catch (e) {
    h.innerHTML = `<p>${esc(e.message)}</p>`;
  }
}
/** Code from Aran-1: type it over pale letters, or put it in */
function codeKeys(h, given) {
  if (!cur) return;
  $$('pre.code', h).forEach(p => {
    const t = $$('div', p)
        .map(x => (x.textContent === ' ' ? '' : x.textContent))
        .join('\n'),
      r = document.createElement('div');
    r.className = 'row';
    r.style.margin = '0 0 12px';
    r.innerHTML = '<button class="key small ghosty">Type it over</button><button class="flat">Put it in</button>';
    r.children[0].onclick = () => shade(t);
    r.children[1].onclick = () => put(t);
    p.after(r);
  });
}
/** In a page: CSS belongs into <style>, JavaScript into <script>, wherever the cursor is */
function rightPlace(code) {
  const n = ed.line;
  if (kind(cur) !== 'html' || /^\s*<[a-z!]/i.test(code)) return n;
  const js = /\b(const|let|function|document|console|set(Interval|Timeout))\b|=>|\+=|\w\(.*\);/.test(code),
    want = js ? 'js' : /\{[^{}]*:|^\s*[\w-]+\s*:/.test(code) ? 'css' : '';
  if (!want || ed.zone(ed.v.slice(0, ed.at(n, 999))) === want) return n;
  const L = ed.v.split('\n'),
    i = L.findLastIndex(l => new RegExp(js ? '</script' : '</style', 'i').test(l));
  return i > 0 ? i : n;
}
/** Where this code goes, and the change itself. Returns the first new line */
function patch(code, write) {
  const { from, to, lines } = putAt(
      ed.v,
      code,
      rightPlace(code) - 1,
      trouble && trouble.line ? trouble.line - 1 : undefined,
    ),
    F = ed.v.split('\n'),
    text = lines.join('\n'),
    shown = write ? text : /^\s*/.exec(lines[0] || '')[0];
  if (from < to) ed.type(shown, ed.at(from + 1), ed.at(to, 1e9));
  else if (from >= F.length) ed.type('\n' + shown, ed.v.length);
  else {
    ed.type(shown + '\n', ed.at(from + 1));
    ed.goto(from + 1, 1e9);
  }
  return { at: from + 1, n: lines.length, text };
}
function shade(code) {
  const { at, text } = patch(code, false);
  ed.goto(at, 1e9);
  ed.shade(text.replace(/^\s+/, ''));
  toast('Type over the pale letters. Tab takes a word, Esc stops.');
}
function put(code) {
  const { at, n, text } = patch(code, true);
  M.given += text.length;
  const gap = ed.v.indexOf('__', ed.at(at));
  if (/__/.test(text) && gap >= 0) {
    ed.t.setSelectionRange(gap, gap + /^_+/.exec(ed.v.slice(gap))[0].length);
    ed.moved();
    toast('Fill in the gaps. Tab jumps to the next one.');
  } else {
    // show for a moment what is new
    const m = {};
    for (let i = 0; i < n; i++) m[at + i] = { cls: 'hit' };
    ed.goto(at + Math.max(0, n - 1), 1e9);
    ed.mark(m);
    later('new', 2600, () => Object.values(ed.marks).some(x => x.cls === 'hit') && ed.mark({}));
  }
  keep();
}
async function askAi(text, b) {
  b = b || {};
  const q = text || { explain: 'What does this do?' }[b.kind] || '';
  S.chat = S.chat || [];
  const sure = b.part
    ? lineByLine(b.part)
    : facts_({ text: q })
        .slice(0, 2)
        .map(f => `<p>${prose(f)}</p>`)
        .join('');
  const c = card(
    'ask',
    `<div class="of"><span>${esc(q.length > 120 ? q.slice(0, 118) + '…' : q)}</span><b class="x" data-a="x">×</b></div>${b.part ? code_(b.part.split('\n').slice(0, 8).join('\n'), ed.zone(ed.v.slice(0, ed.t.selectionStart))) : ''}${sure ? `<div class="teach sure">${sure}</div>` : ''}<div class="ai"></div><div class="row after" hidden><button class="flat" data-a="deep">Think harder</button><button class="flat" data-a="show">Just show me the code</button></div>`,
    {
      x() {
        if (busyAi) busyAi.abort();
        drop('ask');
      },
      deep(e) {
        $('.after', e).hidden = true;
        say_ai(e, { kind: 'deep', text: q, part: b.part });
      },
      show(e) {
        $('.after', e).hidden = true;
        say_ai(e, { kind: 'show', text: q, part: b.part });
      },
    },
  );
  const t = await say_ai(c, { kind: b.kind || 'ask', text: q, part: b.part, before: S.chat.slice(-2) });
  if (t) {
    S.chat = [...S.chat, [q, t]].slice(-4);
    const a = $('.after', c);
    if (a) a.hidden = false;
  }
}
function idle() {
  if (Object.keys(cards).some(k => k !== 'idle')) return;
  const L = next(M, order(), now(), here()),
    d = L.filter(x => x.do !== 'lesson'),
    n = L.find(x => x.do === 'lesson');
  if (!cur) {
    drop('idle');
    card('idle', `<h2>I will sit here and help.</h2><p class="like">Open something, and I explain while you type.</p>`);
    return;
  }
  if (!M.placed && kind(cur) === 'py') {
    card(
      'idle',
      `<h2>Shall I find out what you already know?</h2><p>A few short questions. Then I never explain what you know, and I see what comes next.</p><div class="row"><button class="key small" data-a="p">Find my level</button></div>`,
      { p: placement },
    );
    return;
  }
  if (d.length) {
    const w = d[0],
      t = w.do === 'trap';
    card(
      'idle',
      `<div class="of"><span>${t ? 'A weak spot is ready' : 'Before you forget it'}</span></div><h2>${esc(t ? cap(TRAPS[w.id].name) : star_[w.id].name)}</h2><p>${prose(t ? TRAPS[w.id].why : star_[w.id].what[0].toUpperCase() + star_[w.id].what.slice(1) + '.')}</p><div class="row"><button class="key small" data-a="go">${d.length > 1 ? 'Five good minutes' : 'One quick exercise'}</button></div>`,
      { go: () => (d.length > 1 ? five() : t ? drillTrap(w.id) : recall(w.id)) },
    );
    return;
  }
  if (n) {
    const s = star_[n.id];
    card(
      'idle',
      `<div class="of"><span>Ready for something new?</span></div><h2>${esc(s.name)}</h2><p>${prose(cap(s.what))}. ${prose(cap(s.like))}.</p>${code_(s.ex, s.lang)}<div class="row"><button class="key small" data-a="go">Teach me this</button><button class="flat" data-a="know">I know it</button></div>`,
      {
        go: () => lesson(n.id),
        know() {
          prove(n.id);
        },
      },
    );
  }
}
/** A big first letter, but never in code */
const cap = t => (!t || t[0] === '`' ? t : t[0].toUpperCase() + t.slice(1));
const here = () => {
  const k = kind(cur);
  if (!SEEN[k]) return [];
  const o = [];
  for (const l of k === 'html' ? ['html', 'css', 'js'] : [k])
    for (const i in SEEN[l])
      if (
        SEEN[l][i].test(l === 'css' && k === 'html' ? styles(ed.v) : l === 'js' && k === 'html' ? scripts(ed.v) : ed.v)
      )
        o.push(l + '.' + i);
  return o;
};
function order() {
  const k = kind(cur),
    f =
      k === 'py'
        ? ['py', 'html', 'css', 'js']
        : k === 'js'
          ? ['js', 'html', 'css', 'py']
          : k === 'css'
            ? ['css', 'html', 'js', 'py']
            : k === 'html'
              ? ['html', 'css', 'js', 'py']
              : ['py', 'html', 'css', 'js'];
  return f.flatMap(l => STARS[l].map(s => s.key));
}
function dot() {
  const n = next(M, order(), now(), []).filter(x => x.do !== 'lesson').length;
  $('#rail .dot').hidden = !n;
}
