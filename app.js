// Aran-1 Code: the window comes alive here. The mind (mind.js) decides what is taught, the other files show it.

// ---- the line you are on, in plain words, by the little one
/** A line of code in plain words, or '' */
function inWords(z, s) {
  for (const [re, f] of LINE[z] || []) {
    const k = re.exec(s);
    if (k) {
      try {
        return f(k, s);
      } catch (e) {
        return '';
      }
    }
  }
  return '';
}
let lensWas = 0;
function lens(n, t) {
  if (!ed) return;
  const l = ed.lens;
  if (!cur || SH) return;
  if (filmLine) {
    n = filmLine;
    t = ed.text(n);
  }
  const z = ed.zone(ed.v.slice(0, ed.at(n) + Math.min(t.length, t.search(/\S|$/)))),
    s = t.trim();
  $('#where').textContent = `Line ${n}`;
  let w = '';
  const m = ed.marks[n];
  if (m && m.cls === 'err') w = m.title;
  else if (s) w = inWords(z, s);
  const was = m || filmLine ? '' : valuesOf(n);
  const x = (t.length + 3) * ed.cw,
    roomy = ed.in.clientWidth + ed.in.scrollLeft - 60 - x;
  l.hidden = !s && !ed.ghost;
  const need = (w ? w.length * 7.3 : 0) + (was ? was.length * 8 + 26 : 0) + 30,
    fits = roomy > Math.min(was ? need : 150, need);
  l.style.transform = `translate(${x}px,${(n - 1) * ed.lh}px)`;
  const h =
    critter(m && m.cls === 'err' ? 'oops' : '', n !== lensWas ? 'walk' : '') +
    (w && fits ? `<span>${esc(w)}</span>` : '') +
    (was && roomy > was.length * 8 + 60 ? `<em>${esc(was)}</em>` : '');
  if (l.dataset.h !== h + n) {
    l.dataset.h = h + n;
    l.innerHTML = h;
    const sp = $('span', l);
    if (sp) {
      sp.style.maxWidth = Math.max(60, roomy - 40 - (was ? was.length * 8 + 26 : 0)) + 'px';
      sp.style.overflow = 'hidden';
      sp.style.textOverflow = 'ellipsis';
    }
  }
  if (roomy < 34) l.hidden = true;
  const p = ed.t.selectionStart - ed.at(n),
    num = z !== 'py' && [...t.matchAll(/\d*\.?\d+/g)].some(k => p >= k.index && p <= k.index + k[0].length);
  $('#tell').textContent = [
    w && !fits ? w : '',
    was && roomy <= was.length * 8 + 60 ? was : '',
    num ? '⌥ and drag on the number: it changes while you watch' : '',
  ]
    .filter(Boolean)
    .join('  ·  ');
  lensWas = n;
  if (kind(cur) === 'html' && !T.fast) page.say({ do: 'ring', line: z === 'html' ? n : 0 });
}
/** It looks at where you point, and blinks now and then */
let eyes = 0;
addEventListener(
  'pointermove',
  e => {
    if (e.timeStamp - eyes < 60 || S.set.calm) return;
    eyes = e.timeStamp;
    for (const c of $$('#brand .cr,.hi .cr,.empty .cr,.verdict .cr')) {
      const g = $('.eye', c);
      if (!g) continue;
      const r = c.getBoundingClientRect(),
        x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height * 0.45,
        d = Math.hypot(x, y) || 1,
        k = Math.min(0.42, d / 260);
      g.style.transform = `translate(${((x / d) * k).toFixed(2)}px,${((y / d) * k * 0.8).toFixed(2)}px)`;
    }
  },
  { passive: true },
);
(function blink() {
  setTimeout(
    () => {
      if (!document.hidden && !S.set.calm)
        for (const c of $$('.cr'))
          if ($('.eye', c)) {
            c.classList.add('blink');
            setTimeout(() => c.classList.remove('blink'), 120);
          }
      blink();
    },
    2600 + Math.random() * 4200,
  );
})();
function walk(c) {
  const e = $('#brand svg');
  if (!e) return;
  e.classList.remove('happy');
  void e.getBoundingClientRect();
  e.classList.add(c);
}

// ---- find
const F = { L: [], i: 0 };
function find(d) {
  const v = $('#find input').value.toLowerCase();
  F.L = [];
  if (v) {
    const s = ed.v.toLowerCase();
    let i = -1;
    while ((i = s.indexOf(v, i + 1)) >= 0 && F.L.length < 5000) F.L.push(i);
  }
  if (!F.L.length) {
    $('#find span').textContent = v ? 'none' : '';
    return;
  }
  if (d) F.i = (F.i + d + F.L.length) % F.L.length;
  else {
    F.i = F.L.findIndex(x => x >= ed.t.selectionStart);
    if (F.i < 0) F.i = 0;
  }
  $('#find span').textContent = `${F.i + 1} / ${F.L.length}`;
  const a = F.L[F.i],
    n = ed.v.slice(0, a).split('\n').length;
  ed.t.setSelectionRange(a, a + v.length);
  ed.see(n, true);
  ed.mark({ [n]: { cls: 'hit' } });
}
function endFind() {
  $('#find').hidden = true;
  ed.mark(trouble && trouble.line ? { [trouble.line]: { cls: 'err', title: trouble.head } } : {});
  ed.t.focus();
}

// ---- everything starts
function changed(v, e) {
  if (!cur) return;
  HAPPENED = null;
  open[cur] = v;
  T.typed = Date.now();
  later('save', 450, saveNow);
  const k = kind(cur);
  if (k !== 'py' && k !== 'txt') {
    T.fast = true;
    later('fast', 500, () => (T.fast = false));
    later('page', e && e.inputType ? 260 : 60, () => stage());
    later('trouble', 1350, check);
    later('quest', 700, questWeb);
  } else {
    later('trouble', 2400, () => {
      if (!trouble) tips();
    });
    if (trouble && trouble.line && ed.marks[trouble.line] && ed.line === trouble.line) ed.mark({});
  }
}
async function start() {
  $('#brand').innerHTML = critter('');
  ed = new Editor($('#edit'), {
    change: changed,
    line: lens,
    run: () => go(),
    ask: s => askAi('', { kind: 'explain', part: s }),
    wrote: n => {
      M.own += n;
    },
    mark: () => {
      $('#cards').scrollTop = 0;
    },
    shaded: () => {
      toast('That is it.');
      bell('good');
      T.typed = Date.now() - 5000;
      check();
      questWeb();
    },
  });
  page = new Page($('#page'), onPage);
  con = new Console($('#console'), {
    tell: t => {
      if (run) {
        run.said.push(t);
        (S.said = S.said || {})[run.name] = run.said.slice(0, 60);
        api('/tell', { id: run.id, text: t }).catch(() => {});
      }
    },
    stop: () => stop(true),
  });
  film = new Film($('#film'), {
    say: filmSay,
    line: (n, end) => {
      filmLine = end ? 0 : n;
      ed.mark(n ? { [n]: { cls: end ? 'err' : 'filmed' } } : {});
      if (n) ed.see(n, true);
    },
  });
  try {
    about = await api('/about');
    const r = await api('/state');
    S = Object.assign({ set: {}, side: 'learn' }, r.state);
    S.set = S.set || {};
    for (const m of S.made || []) delete m.growing;
    M = mind(S.m);
    M.open = null;
    await list();
  } catch (e) {
    $('#hello').hidden = false;
    $('#hello').innerHTML = `<div class="hi"><h1>Something is wrong.</h1><p>${esc(e.message)}</p></div>`;
    return;
  }
  dress();
  if (S.w) $('#right').style.width = S.w;
  if (S.h) $('#coach').style.height = S.h;
  S.tabs = (S.tabs || []).filter(n => files.some(f => f.name === n && f.open));
  const k = S.side;
  S.side = '';
  dot();
  if (S.cur && S.tabs.includes(S.cur)) {
    if (k) side(k);
    await openFile(S.cur);
  } else hello();
  setInterval(() => {
    dot();
    if (!document.hidden) list();
  }, 30000);
  window.READY = true;
}
$('#tabs').onclick = e => {
  const t = e.target.closest('.tab');
  if (t) e.target.dataset.x ? closeTab(t.dataset.n) : openFile(t.dataset.n);
};
$('#plus').onclick = () => newFile();
$('#run').onclick = go;
$('#slow').onclick = slow;
$('#wand').onclick = () => wand(!wandOn);
$('#out').onclick = async () => {
  await saveNow();
  const { path } = await api('/where', { name: T.pageOf });
  native ? native.postMessage({ do: 'show', path }) : toast(path);
};
$$('#rail button').forEach(b => (b.onclick = () => side(b.dataset.side)));
$('#side').addEventListener('click', e => {
  const m = e.target.closest('[data-m]'),
    f = e.target.closest('.fi[data-n]');
  if (m) {
    e.stopPropagation();
    const n = f.dataset.n,
      x = n.split('.').pop();
    ask_(
      n,
      '',
      [
        [
          'Delete',
          async () => {
            try {
              await api('/trash', { name: n });
              if ((S.tabs || []).includes(n)) {
                delete open[n];
                T.saved = '';
                const w = n === cur;
                S.tabs = S.tabs.filter(y => y !== n);
                if (w) {
                  cur = '';
                  S.tabs.length ? openFile(S.tabs[0]) : hello();
                }
                tabs();
              }
              await list();
              toast('It is in the Trash.');
            } catch (z) {
              toast(z.message);
            }
          },
        ],
        ['Cancel'],
        [
          'Rename',
          async b => {
            const v = $('input', b).value.trim();
            let t = v.includes('.') ? v : v + '.' + x;
            if (t === n) return;
            try {
              if (n === cur) await saveNow();
              await api('/rename', { name: n, to: t });
              for (const q in S.quests || {}) if (S.quests[q].file === n) S.quests[q].file = t;
              for (const q of S.made || []) if (q.file === n) q.file = t;
              if (open[n] != null) {
                open[t] = open[n];
                stamps[t] = stamps[n];
                delete open[n];
              }
              S.tabs = (S.tabs || []).map(y => (y === n ? t : y));
              if (cur === n) {
                cur = '';
                await list();
                await openFile(t);
              }
              tabs();
              await list();
            } catch (z) {
              toast(z.message);
              return false;
            }
          },
        ],
      ],
      `<input class="field" value="${esc(n)}" aria-label="Name">`,
    );
    return;
  }
  if (f) openFile(f.dataset.n);
});
$('#hello').onclick = e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  const g = b.dataset.go;
  g === 'new' ? newFile() : g === 'place' ? placement() : g === 'five' ? five() : startQuest(g);
};
const A_ = $('#ask textarea'),
  grow = () => {
    A_.style.height = 'auto';
    A_.style.height = Math.min(120, A_.scrollHeight) + 'px';
  };
A_.oninput = grow;
A_.onkeydown = e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('#ask').requestSubmit();
  }
  if (e.key === 'Escape') ed.t.focus();
};
$('#ask').onsubmit = e => {
  e.preventDefault();
  const t = A_.value.trim();
  if (!t) return A_.focus();
  A_.value = '';
  grow();
  askAi(t);
};
$('#find').onclick = e => {
  const b = e.target.closest('[data-f]');
  if (b) +b.dataset.f ? find(+b.dataset.f) : endFind();
};
$('#find input').oninput = () => find(0);
$('#find input').onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    find(e.shiftKey ? -1 : 1);
  }
  if (e.key === 'Escape') endFind();
};
for (const [id, ax] of [
  ['split', 'x'],
  ['split2', 'y'],
]) {
  const s = $('#' + id),
    set = v => {
      if (ax === 'x') {
        const w = $('main').clientWidth;
        S.w = Math.round(Math.max(24, Math.min(70, (v / w) * 100))) + '%';
        $('#right').style.width = S.w;
      } else {
        const h = $('#right').clientHeight;
        S.h = Math.round(Math.max(18, Math.min(84, (v / h) * 100))) + '%';
        $('#coach').style.height = S.h;
      }
    };
  s.onpointerdown = e => {
    s.setPointerCapture(e.pointerId);
    document.body.classList.add('drag');
    $('#stage').style.pointerEvents = 'none';
    s.onpointermove = q => {
      const r = $('#right').getBoundingClientRect();
      set(ax === 'x' ? r.right - q.clientX - 6 : r.bottom - q.clientY - 6);
    };
    s.onpointerup = () => {
      s.onpointermove = null;
      document.body.classList.remove('drag');
      $('#stage').style.pointerEvents = '';
      keep();
      ed.moved(true);
    };
  };
  s.onkeydown = e => {
    const d = { ArrowLeft: 20, ArrowRight: -20, ArrowUp: 20, ArrowDown: -20 }[e.key];
    if (d) {
      e.preventDefault();
      set((ax === 'x' ? $('#right').clientWidth : $('#coach').clientHeight) + d);
      keep();
    }
  };
}
addEventListener('keydown', e => {
  const c = e.metaKey || e.ctrlKey,
    k = e.key.toLowerCase();
  if ($('.ask-box')) return;
  if (SH) {
    if (e.key === 'Escape') closeSheet();
    else if (SH.key && !/INPUT|TEXTAREA/.test(e.target.tagName)) SH.key(e);
    return;
  }
  if (!sheet.hidden) {
    if (e.key === 'Escape') closeSheet();
    return;
  }
  if (c && k === 'r') {
    e.preventDefault();
    e.shiftKey ? slow() : go();
  } else if (c && k === 's') {
    e.preventDefault();
    saveNow().then(() => toast('Saved. It also saves by itself.'));
  } else if (c && k === 'n') {
    e.preventDefault();
    newFile();
  } else if (c && k === 'w') {
    e.preventDefault();
    cur && closeTab(cur);
  } else if (c && k === 'f' && cur) {
    e.preventDefault();
    $('#find').hidden = false;
    const s = ed.v.slice(ed.t.selectionStart, ed.t.selectionEnd);
    if (s && !s.includes('\n')) $('#find input').value = s;
    $('#find input').select();
    find(0);
  } else if (c && k === 'e' && cur) {
    e.preventDefault();
    const s = ed.v.slice(ed.t.selectionStart, ed.t.selectionEnd) || ed.text(ed.line);
    s.trim() && askAi('', { kind: 'explain', part: s });
  } else if (c && (k === '=' || k === '+')) {
    e.preventDefault();
    zoom(1);
  } else if (c && k === '-') {
    e.preventDefault();
    zoom(-1);
  } else if (c && /^[1-4]$/.test(k)) {
    e.preventDefault();
    side(['files', 'learn', 'sky', 'past'][k - 1]);
  } else if (
    !$('#film').hidden &&
    document.activeElement !== ed.t &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
  ) {
    e.preventDefault();
    film.stop();
    film.go(film.i + (e.key === 'ArrowLeft' ? -1 : 1));
  } else if (e.key === 'Escape' && wandOn) wand(false);
});
addEventListener('blur', () => {
  open[cur] != null && saveNow();
});
addEventListener('resize', () => ed && ed.moved(true));
window.fromApp = async d => {
  if (d.do === 'folder') {
    try {
      await saveNow();
      about = await api('/root', { path: d.path });
      cur = '';
      open = {};
      stamps = {};
      S.tabs = [];
      await list();
      hello();
      side('files', true);
    } catch (e) {
      toast(e.message);
    }
  }
  if (d.do === 'key')
    (
      ({
        run: go,
        slow,
        new: newFile,
        save: () => saveNow().then(() => toast('Saved. It also saves by itself.')),
        close: () => cur && closeTab(cur),
        undo: () => undo_(-1),
        redo: () => undo_(1),
        find: () => menuKey('f'),
        explain: () => menuKey('e'),
        five,
        sky: () => SH || skyMap(),
        learn: () => side('learn'),
        bigger: () => zoom(1),
        smaller: () => zoom(-1),
      })[d.key] || (() => {})
    )();
};
const undo_ = d => {
  const e = (SH && SH.eds.find(x => x.t === document.activeElement)) || (document.activeElement === ed.t && ed);
  e ? e.undo(d) : document.execCommand(d < 0 ? 'undo' : 'redo');
};
const menuKey = k =>
  dispatchEvent(new KeyboardEvent('keydown', { key: k, metaKey: true, bubbles: true, cancelable: true }));
/** Before the app closes: keep what was typed a moment ago */
window.lastWords = async () => {
  if (run) stop();
  if (cur) open[cur] = ed.v;
  await saveNow();
  S.m = M;
  await api('/keep', { state: S });
};
if (native) {
  $('#top').addEventListener('mousedown', e => {
    if (!e.button && !e.target.closest('button,.tab,input'))
      native.postMessage({ do: e.detail === 2 ? 'zoom' : 'drag' });
  });
  sheet.addEventListener('mousedown', e => {
    if (!e.button && e.target.closest('.sh-top') && !e.target.closest('button'))
      native.postMessage({ do: e.detail === 2 ? 'zoom' : 'drag' });
  });
}
start();
