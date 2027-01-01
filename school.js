// Lessons and exercises, and the short check that finds your level.
const sheet = $('#sheet');
let SH = null;
function closeSheet() {
  if (SH) {
    SH.eds.forEach(e => e.gone());
    SH = null;
  }
  sheet.hidden = true;
  sheet.innerHTML = '';
  dot();
  if (cur) ed.t.focus({ preventScroll: true });
  if (S.side === 'learn') side('learn', true);
  quest();
  idle();
  keep();
}
/** items: {see} a lesson page, or {d, key, trap} an exercise */
function play(title, items, end, o) {
  if (SH) SH.eds.forEach(e => e.gone());
  SH = { items: [...items], i: 0, title, end, eds: [], log: [], o: o || {}, again: {} };
  sheet.hidden = false;
  if (busyAi) busyAi.abort();
  step();
}
function frame(h, l) {
  if (l) sheet.dataset.lang = l;
  else delete sheet.dataset.lang;
  SH.eds.forEach(e => e.gone());
  SH.eds = [];
  sheet.innerHTML = `<div class="sh-top"><b>${esc(SH.title)}</b><div class="steps">${SH.items.map((_, i) => `<i class="${i < SH.i ? 'y' : i === SH.i ? 'n' : ''}"></i>`).join('')}</div><button class="flat" data-close>Back to my code</button></div><div class="sh-in"><div class="les">${h}</div></div>`;
  $('[data-close]', sheet).onclick = closeSheet;
}
function mini(box, lang, v, o) {
  box.classList.add('mini');
  const e = new Editor(box, Object.assign({ lang, value: v, label: 'Your code', mini: 1 }, o || {}));
  const fit = () => {
    const n = Math.max(3, Math.min(13, e.v.split('\n').length + 1));
    box.style.height = n * 26.5 + 26 + 'px';
    e.close();
  };
  const c = e.o.change;
  e.o.change = (...a) => {
    fit();
    c && c(...a);
  };
  SH.eds.push(e);
  setTimeout(() => {
    e.size();
    e.draw(true);
    fit();
  });
  return e;
}
const webPage = (l, c, h) =>
  l === 'css' ? `<style>${c}</style>${h || ''}` : l === 'js' ? `${h || ''}<script>${c}</scr` + `ipt>` : c;
const look_ = (box, l, c, h) => {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', '');
  f.title = 'Result';
  const o = $$('iframe', box);
  fill(f, '<!doctype html><style>body{font:17px system-ui;margin:14px}</style>' + webPage(l, c, h));
  box.appendChild(f);
  f.onload = () => o.forEach(x => x.remove());
};
function step() {
  const it = SH.items[SH.i];
  if (!it) return finish();
  if (it.see) return seePage(it.see);
  exercise(it);
}
const bigStar = (key, v) =>
  `<svg class="bs" viewBox="0 0 100 100" aria-hidden="true">${starSvg(50, 50, 46, v >= 2 ? 'var(--tint)' : 'none', 1).replace('/>', ' stroke="var(--tint)" stroke-width="2.5" stroke-linejoin="round"/>')}${v === 1 || v === 0 ? starSvg(50, 50, v ? 26 : 10, 'var(--tint)', v ? 0.8 : 0.5) : ''}</svg>`;
/** A program as a film, right inside the lesson */
async function watch(box, code, say, mark) {
  box.classList.add('filmbox');
  box.innerHTML = '<p class="wait" style="padding:12px"></p>';
  try {
    const f = await api('/film', { code, answers: say || [] });
    if (!SH) return;
    const fl = new Film(box, { say: filmSay, line: (n, end) => mark && mark(n, end) });
    fl.start(f, code);
    SH.eds.push({ gone: () => fl.stop() });
    setTimeout(() => box.isConnected && !fl.t && fl.i === 0 && fl.play(), 500);
  } catch (e) {
    box.innerHTML = `<p style="padding:12px">${esc(e.message)}</p>`;
  }
}
const filmSay = l => {
  const s = l.trim();
  for (const [re, f] of LINE.py) {
    const k = re.exec(s);
    if (k) return f(k, s);
  }
  return '';
};
function seePage(key) {
  const s = star_[key],
    L = TEACH[key],
    l = s.lang;
  frame(
    `${bigStar(key, level(M, key, now()))}<h1><small>${LANG[l]}</small>${esc(s.name)}</h1><p>${prose(L.t[0])}</p><p>${prose(L.t[1])}</p><div class="duo"><div class="m"></div><div class="res"><small>${l === 'html' || l === 'css' ? 'This is what it looks like' : 'This is what it shows'}</small><span></span></div></div><p style="margin-top:14px"><b>Watch out.</b> ${prose(L.t[2])}</p><div class="sh-bot"><button class="key" data-next>Let me try</button>${l === 'py' ? '<button class="key ghosty" data-watch>Watch it slowly</button>' : ''}<span class="muted">Change the example. You cannot break anything.</span></div>`,
    l,
  );
  const res = $('.res', sheet),
    show = async () => {
      if (res.classList.contains('filmbox')) {
        res.classList.remove('filmbox');
        res.innerHTML = '<small>This is what it shows</small><span></span>';
        e.mark({});
      }
      const c = e.v;
      if (l === 'html' || l === 'css') {
        $('span', res).textContent = '';
        look_(res, l, c, L.html);
      } else {
        const r =
          l === 'py'
            ? await api('/try', { code: c }).catch(x => ({ out: '', err: x.message }))
            : await tryJs({ html: L.html, wait: 450 }, c);
        if (!SH || c !== e.v) return;
        const p = r.err && (l === 'py' ? pyError(r.err, c) : jsError(r.err, 0, c));
        $('span', res).textContent =
          r.out +
          (p ? (r.out ? '\n' : '') + p.head + ' ' + (p.more || '') : r.late ? '\n(stopped after 4 seconds)' : '');
      }
    };
  const e = mini($('.m', sheet), l, L.demo, { change: () => later('demo', 450, show) });
  show();
  const wb = $('[data-watch]', sheet);
  if (wb)
    wb.onclick = () => {
      clearTimeout(T.demo);
      watch(res, e.v, [], (n, end) => e.mark(n ? { [n]: { cls: end ? 'err' : 'filmed' } } : {}));
    };
  $('[data-next]', sheet).onclick = () => {
    star(M, key).lesson = 1;
    SH.i++;
    step();
  };
  $('[data-next]', sheet).focus();
}
/** Which words of the solution are not in the code yet? Names you may choose yourself are left out */
function stillMissing(sol, code) {
  const words = t => t.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, ' ').match(/[A-Za-z_][\w-]*/g) || [],
    have = new Set(words(code)),
    known_ =
      /^(print|input|int|str|len|range|for|while|if|elif|else|def|return|import|random|randint|choice|break|try|except|ValueError|append|upper|enumerate|class|self|with|open|write|read|in|color|background|font-size|font-weight|padding|margin|border|border-radius|solid|display|flex|grid|gap|grid-template-columns|repeat|transition|hover|let|const|function|console|log|document|querySelector|textContent|addEventListener|push|length|of|style|setTimeout|setInterval|h1|h2|p|a|href|img|src|alt|ul|ol|li|button|id|class|div|placeholder|b)$/,
    miss = [...new Set(words(sol))].filter(w => known_.test(w) && !have.has(w)).slice(0, 2);
  if (miss.length) return `Still missing: ${miss.map(w => `\`${w}\``).join(' and ')}.`;
  const nums = t => t.match(/\d+(?:\.\d+)?/g) || [],
    n = nums(sol).filter(x => !nums(code).includes(x));
  return n.length ? 'All the words are there. Now look at the numbers.' : '';
}
function exercise(it) {
  const d = (it.d = it.d || it.g(R())),
    l = it.key.split('.')[0],
    T_ = it.trap ? TRAPS[it.trap].name : star_[it.key].name;
  let tries = 0,
    over = false;
  frame(
    `<h1 style="font-size:16px;letter-spacing:0;color:var(--tint);margin:0">${esc(cap(T_))}${it.trap ? ' · weak spot' : ''}</h1><div class="q">${prose(d.q)}</div><div class="body"></div><div class="v"></div><div class="sh-bot"></div>`,
    l,
  );
  const B = $('.body', sheet),
    bot = $('.sh-bot', sheet),
    V = $('.v', sheet);
  const verdict = (ok, head, why, final) => {
    V.innerHTML = `<div class="verdict ${ok ? 'r' : 'w'}">${critter(ok ? 'glad' : 'hm', ok ? 'happy' : '')}<div><b>${esc(head)}</b><p>${prose(why)}</p></div></div>`;
    bell(ok ? 'good' : 'oops');
    if (ok) sparkAt($('.verdict', sheet), TINT[l], 46);
    if (final) {
      over = true;
      bot.innerHTML = '<button class="key">Go on</button>';
      bot.firstChild.onclick = () => {
        SH.i++;
        step();
      };
      setTimeout(() => bot.firstChild && bot.firstChild.focus(), 30);
      V.scrollIntoView({ block: 'nearest' });
    }
  };
  const count = ok => {
    const how = d.t;
    if (SH.o.place) {
      SH.o.place.push([it.key, ok]);
      SH.log.push({ key: it.key, ok });
      return;
    }
    const a = level(M, it.key, now());
    learn(M, it.key, ok, how, now(), it.fresh);
    SH.log.push({ key: it.key, trap: it.trap, ok, a, z: level(M, it.key, now()) });
    if (!ok && (SH.again[it.key + (it.trap || '')] || 0) < 2) {
      SH.again[it.key + (it.trap || '')] = (SH.again[it.key + (it.trap || '')] || 0) + 1;
      SH.items.push({ g: it.g, key: it.key, trap: it.trap, fresh: it.fresh });
    }
    keep();
  };
  const skip = `<button class="flat" data-skip>${SH.o.place ? 'I do not know' : 'Show me'}</button>`,
    GOOD = ['Yes!', 'Right.', 'Exactly.', 'You got it.'];
  const good = () => GOOD[SH.i % GOOD.length];
  const place = () => {
    const q = SH.o.more();
    if (q) SH.items.push(q);
  };
  if (d.t === 'pick') {
    const A = R().some([0, 1, 2], 3),
      txt = d.a.every(x => !/[<>={}()[\];#]|\bid\b/.test(x));
    B.innerHTML = `<div class="ans">${A.map(i => `<button data-i="${i}" class="${txt ? 'txt' : ''}">${esc(d.a[i])}</button>`).join('')}</div>`;
    bot.innerHTML = skip;
    const done = i => {
      if (over) return;
      const ok = i === 0;
      $$('.ans button', B).forEach(b => {
        b.disabled = true;
        if (b.dataset.i === '0') b.classList.add('r');
        else if (+b.dataset.i === i) b.classList.add('w');
      });
      count(ok);
      if (SH.o.place) place();
      verdict(ok, ok ? good() : i < 0 ? 'This one:' : 'Not quite.', d.why, true);
    };
    B.onclick = e => {
      const b = e.target.closest('[data-i]');
      b && done(+b.dataset.i);
    };
    $('[data-skip]', bot).onclick = () => done(-1);
    SH.key = e => {
      if (!over && /^[123]$/.test(e.key)) done(A[+e.key - 1]);
    };
  } else if (d.t === 'type') {
    B.innerHTML =
      code_(d.c, l) +
      '<input class="say-in" placeholder="Type it here" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer">';
    const i = $('input', B),
      N = x =>
        x
          .trim()
          .replace(/\s+/g, ' ')
          .replace(/^["']|["']$/g, '');
    bot.innerHTML = `<button class="key">Check</button>${skip}${l === 'py' ? '<button class="flat" data-run hidden>Run it</button>' : ''}`;
    const done = g => {
      if (over) return;
      const ok =
        g &&
        (N(i.value) === N(d.a) ||
          (N(i.value).toLowerCase() === N(d.a).toLowerCase() && !/^(true|false|none)$/i.test(d.a)) ||
          (/^\[/.test(d.a) && N(i.value).replace(/ /g, '') === d.a.replace(/ /g, '')));
      if (g && !i.value.trim()) {
        i.focus();
        return;
      }
      i.readOnly = true;
      i.classList.add(ok ? 'r' : 'w');
      count(!!ok);
      if (SH.o.place) place();
      verdict(ok, ok ? good() : `It is ${d.a}`, d.why, true);
      if (l === 'py' && !SH.o.place) {
        const w = document.createElement('button');
        w.className = 'key ghosty';
        w.textContent = 'Watch it slowly';
        w.onclick = () => {
          w.remove();
          const P = $('pre.code', B),
            x = document.createElement('div');
          x.className = 'res wide';
          P.after(x);
          i.hidden = true;
          watch(x, d.c, d.say, n => $$('div', P).forEach((y, k) => y.classList.toggle('filmed', k === n - 1)));
        };
        bot.appendChild(w);
      }
    };
    bot.firstChild.onclick = () => done(true);
    $('[data-skip]', bot).onclick = () => done(false);
    i.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        done(true);
      }
    };
    i.focus();
  } else {
    const web = l === 'html' || l === 'css';
    B.innerHTML = `<div class="duo"><div class="m big"></div><div class="res"><small>${web ? 'This is what it looks like' : 'This is what it shows'}</small><span></span></div></div>${d.html && l !== 'html' ? `<p class="muted" style="font-size:14px;margin:12px 0 0">The page: <code class="in">${esc(d.html)}</code></p>` : ''}${d.say ? `<p class="muted" style="font-size:14px;margin:12px 0 0">When it asks, I type: ${d.say.map(x => `<code class="in">${esc(x)}</code>`).join(', then ')}</p>` : ''}`;
    const res = $('.res', B),
      see = () => web && look_(res, l, e.v, d.html);
    const e = mini($('.m', B), l, d.c, {
      change: () => {
        V.innerHTML = '';
        later('demo', 350, see);
      },
      key: q => {
        if (q.key === 'Enter' && (q.metaKey || q.shiftKey)) {
          q.preventDefault();
          q.stopPropagation();
          chk();
        }
      },
    });
    see();
    bot.innerHTML = `<button class="key">${web ? 'Check' : 'Run and check'}</button>${skip}<span class="muted">⌘Enter</span>`;
    const shown = () => {
      over = true;
      const o = $('.m', B);
      o.insertAdjacentHTML('beforebegin', '');
      V.innerHTML = '';
    };
    let doing = false;
    const chk = async () => {
      if (over || doing) return;
      doing = true;
      const c = e.v;
      let o = '',
        x = '',
        dd;
      if (!web) {
        $('span', res).textContent = '...';
        const r =
          l === 'py'
            ? await api('/try', { code: c, say: d.say }).catch(z => ({ out: '', err: z.message }))
            : await tryJs(d, c);
        if (!SH) return;
        o = r.out;
        x = r.err;
        dd = r.d;
        $('span', res).textContent = o || (x || r.late ? '' : '(nothing)');
        if (r.late) x = 'never ends';
      }
      doing = false;
      let ok = false;
      try {
        ok = !x && d.ok(c, o, dd);
      } catch (z) {}
      // written differently, but the same result: also right
      if (!ok && web && !webErrors(l === 'html' ? c : '', l === 'css' ? [[c, 1]] : [], [], {}).length)
        ok = l === 'css' ? await sameLook(d.html, c, d.sol, d.c) : sameTree(c, d.sol);
      if (!SH || over) return;
      if (ok) {
        count(tries < 2);
        if (SH.o.place) place();
        verdict(true, good(), d.why, true);
        return;
      }
      tries++;
      const p =
        x === 'never ends'
          ? { head: 'It never ends, so I stopped it.', more: 'Which line changes what the loop asks?' }
          : x
            ? (l === 'py' ? pyError(x, c) : jsError(x, 0, c)) || { head: x, more: '' }
            : web
              ? webErrors(l === 'html' ? c : '', l === 'css' ? [[c, 1]] : [], [], {
                  doc: new DOMParser().parseFromString(d.html || '', 'text/html'),
                })[0] || null
              : null;
      if (p && p.line) e.mark({ [p.line]: { cls: 'err' } });
      const more = p
        ? p.more || ''
        : web
          ? stillMissing(d.sol, c) || 'Something is still missing. Does every part of the question happen?'
          : `It runs, but ${o.trim() ? `it shows ${o.trim().split('\n')[0].slice(0, 40)}` : 'it shows nothing'}. ${stillMissing(d.sol, c) || 'Read the question once more.'}`;
      verdict(false, p ? p.head : 'Not yet.', more, false);
      if (tries >= 2 && !$('.hint', bot)) {
        bot.insertAdjacentHTML(
          'beforeend',
          '<span class="muted hint">Stuck? Show me is fine. You get a new one later.</span>',
        );
      }
    };
    bot.firstChild.onclick = chk;
    $('[data-skip]', bot).onclick = () => {
      if (over) return;
      if (SH.o.place) {
        count(false);
        place();
        SH.i++;
        step();
        return;
      }
      count(false);
      V.innerHTML = '';
      const o = code_(d.sol, l);
      verdict(false, 'This is one way:', '', true);
      $('.verdict div', V).innerHTML = `<b style="color:var(--text)">This is one way:</b>${o}<p>${prose(d.why)}</p>`;
    };
    setTimeout(() => {
      e.goto(d.t === 'write' ? 99 : 1, 999);
    }, 40);
  }
}
function finish() {
  const L = SH.log,
    by = {};
  for (const x of L) {
    const k = x.trap ? '!' + x.trap : x.key;
    by[k] = by[k] || { ok: 0, n: 0, a: x.a };
    by[k].n++;
    if (x.ok) by[k].ok++;
    by[k].z = x.z;
  }
  if (SH.o.place) {
    placed(M, SH.o.order, SH.o.place, now());
    const n = SH.o.order.filter(k => level(M, k, now()) >= 2).length,
      w = next(M, SH.o.order, now(), []).find(x => x.do === 'lesson');
    frame(
      `<h1><small>Found it</small>You know about ${n} of ${SH.o.order.length} Python ideas.</h1><p>I will not explain those again. I may ask about them once, to be sure.</p>${w ? `<p>The next one for you is <b>${esc(star_[w.id].name)}</b>.</p>` : ''}<div class="sh-bot"><button class="key">${w ? 'Teach me that' : 'Back to my code'}</button><button class="flat">Later</button></div>`,
    );
    $('.sh-bot .key', sheet).onclick = () => (w ? lesson(w.id) : closeSheet());
    $('.sh-bot .flat', sheet).onclick = closeSheet;
    sparks(innerWidth / 2, innerHeight * 0.4, '#ffd447', 160);
    bell('star');
    backSky('py');
    keep();
    return;
  }
  for (const k in by)
    if (k[0] === '!') {
      const r = drilled(
        M,
        k.slice(1),
        by[k].ok >= Math.min(2, by[k].n) && L.filter(x => x.trap === k.slice(1)).pop().ok,
        now(),
      );
      by[k].r = r;
    }
  const k1 = Object.keys(by).find(k => k[0] !== '!');
  frame(
    `<div class="done">${k1 ? bigStar(k1, level(M, k1, now())) : critter('glad', 'happy')}</div><h1>${L.every(x => x.ok) ? 'All of it right.' : 'Done. That is how it sticks.'}</h1><div class="sum">${Object.entries(
      by,
    )
      .map(([k, v]) => {
        const t = k[0] === '!';
        return `<div>${critter(v.ok === v.n ? 'glad' : '').replace('class="cr', 'style="width:26px" class="cr')}<span>${esc(t ? cap(TRAPS[k.slice(1)].name) : star_[k].name)}</span><i>${t ? (v.r === 'gone' ? 'gone for good' : healText(M.traps[k.slice(1)])) : ['', 'seen', 'a star', 'a golden star'][v.z] || ''}</i></div>`;
      })
      .join('')}</div><div class="sh-bot"><button class="key">Back to my code</button></div>`,
  );
  $('.sh-bot .key', sheet).onclick = () => {
    const e = SH.end;
    closeSheet();
    e && e();
  };
  $('.sh-bot .key', sheet).focus();
  sparks(innerWidth * 0.35, innerHeight * 0.35, '#ffd447', 110);
  sparks(innerWidth * 0.65, innerHeight * 0.3, '#b9f24a', 110);
  bell('star');
  backSky(document.body.dataset.lang);
  keep();
}
const healText = t =>
    t && t.state === 'weak' ? (t.step ? `comes back ${when(t.due)}` : 'again in a few minutes') : 'better',
  when = t => {
    const d = t - now();
    return d < 36e5
      ? `in ${Math.max(1, Math.round(d / 6e4))} minutes`
      : d < 864e5 * 0.9
        ? 'today'
        : d < 864e5 * 1.9
          ? 'tomorrow'
          : `in ${Math.round(d / 864e5)} days`;
  };
const drills = (key, n, hard) => {
  const g = TEACH[key].g,
    k = g.map((f, i) => ({ f, i, t: f(R()).t })),
    w = { pick: 0, type: 1, fix: 2, write: 3 };
  const L = hard ? k.sort((a, b) => w[b.t] - w[a.t] || Math.random() - 0.5) : k;
  return L.slice(0, n || 9).map(x => ({ g: x.f, key }));
};
function lesson(key) {
  const s = star_[key];
  play(s.name, [{ see: key }, ...drills(key).map(x => Object.assign(x, { fresh: true }))]);
}
const recall = key => play(star_[key].name, drills(key, 1, now_(M.stars[key], now()) > 0.5)),
  prove = key => play('Show me', drills(key, 2, true));
function drillTrap(k) {
  const t = TRAPS[k],
    g = t.g;
  play(
    cap(t.name),
    [...Array(Math.max(2, Math.min(3, g.length))).keys()].map(i => ({ g: g[i % g.length], key: t.star, trap: k })),
  );
}
function five() {
  const L = session(M, order(), now(), here());
  if (!L.length) return toast('Nothing is waiting. Go and build something.');
  play(
    'Five good minutes',
    L.flatMap(x =>
      x.do === 'trap'
        ? TRAPS[x.id].g.slice(0, 2).map(g => ({ g, key: TRAPS[x.id].star, trap: x.id }))
        : x.do === 'recall'
          ? drills(x.id, 1, M.stars[x.id].p > 0.5)
          : [{ see: x.id }, ...drills(x.id).map(d => Object.assign(d, { fresh: true }))],
    ),
  );
}
function placement() {
  const o = STARS.py.map(s => s.key),
    A = [],
    item = () => {
      const k = place(M, o, A);
      if (!k) return null;
      const g = TEACH[k].g.find(f => ['type', 'pick'].includes(f(R()).t)) || TEACH[k].g[0];
      return { g, key: k };
    };
  play('Find my level', [item()], null, { place: A, order: o, more: item });
}
