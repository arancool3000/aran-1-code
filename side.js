// The panels on the left: files, learning, the time machine, setup.
function side(k, force) {
  const e = $('#side');
  if (k === 'sky') {
    skyMap();
    return;
  }
  if (S.side === k && !force) k = '';
  S.side = k;
  $$('#rail button').forEach(b => b.classList.toggle('on', b.dataset.side === k));
  e.hidden = !k;
  pastView(null);
  if (!k) {
    keep();
    return;
  }
  const top = e.scrollTop;
  if (k === 'files') {
    e.innerHTML = `<h2>${esc(about.name || 'Files')}</h2>${files.map(f => `<button class="fi ${f.name === cur ? 'on' : ''} ${f.open ? '' : 'no'}" data-n="${esc(f.name)}" data-k="${kind(f.name)}" title="${esc(f.name)}"><i></i><span>${esc(f.name)}</span>${f.open ? '<small data-m="1" title="Rename or delete">···</small>' : ''}</button>`).join('') || '<p class="muted">Nothing here yet.</p>'}<div class="row" style="margin-top:14px"><button class="key small" data-new>New file</button>${native ? '<button class="flat" data-folder>Other folder</button>' : ''}</div>`;
    $('[data-new]', e).onclick = () => newFile();
    const f = $('[data-folder]', e);
    if (f) f.onclick = () => native.postMessage({ do: 'folder' });
  }
  if (k === 'learn') {
    const W = weak(M),
      due = next(M, order(), now(), []).filter(x => x.do !== 'lesson').length,
      days = [...Array(7).keys()].map(i => {
        const d = new Date(now() - (6 - i) * 864e5);
        return [
          M.days[new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)] || 0,
          'SMTWTFS'[d.getDay()],
        ];
      }),
      mx = Math.max(8, ...days.map(d => d[0])),
      ow = M.own + M.given ? Math.round((100 * M.own) / (M.own + M.given)) : 100,
      watch = Object.keys(M.traps).filter(x => M.traps[x].state === 'watch');
    e.innerHTML = `<h2>Learn</h2>${M.placed ? `<button class="key" data-five style="width:100%">Five good minutes${due ? ` · ${due} waiting` : ''}</button>` : `<button class="key" data-place style="width:100%">Find my level</button><p class="muted">A few questions, so that I skip what you know.</p>`}
<h3>Your weak spots</h3>${
      W.map(x => {
        const t = M.traps[x],
          h = t.hits[t.hits.length - 1];
        return `<div class="weak" data-t="${x}"><b>${esc(cap(TRAPS[x].name))}</b>${h && h.line ? `<code>${esc(h.line)}</code>` : ''}<div class="heal">${[0, 1, 2, 3].map(i => `<i class="${i < t.step ? 'y' : ''}"></i>`).join('')}</div><div class="row"><button class="key small ${t.due <= now() ? '' : 'ghosty'}" data-d>${t.due <= now() ? 'Practise now' : cap(when(t.due))}</button><button class="flat" data-s>Only a slip</button></div></div>`;
      }).join('') ||
      `<p class="muted">${M.runs || M.right ? 'None right now.' : 'None yet. I find them while you code.'}</p>`
    }${watch.length ? `<p class="muted">I keep an eye on: ${watch.map(x => esc(TRAPS[x].name)).join(', ')}.</p>` : ''}${slips(M) ? `<p class="muted">${slips(M)} one-off${slips(M) > 1 ? 's' : ''}, not counted.</p>` : ''}
<h3>Build something real</h3>${Object.entries(QUESTS)
      .map(([i, q]) => projBtn(i, q, S.quests && S.quests[i]))
      .join('')}${(S.made || []).map(m => projBtn(m.id, m, m)).join('')}
<h3>Or anything you can think of</h3><input class="field" id="wish" placeholder="a game where you catch stars" maxlength="160" aria-label="What do you want to build?"><div class="row" style="margin-top:9px"><button class="key small" data-make="html">As a web page</button><button class="key small ghosty" data-make="py">In Python</button></div><p class="muted" id="made"></p>
<h3>This week</h3><div class="week">${days.map(d => `<i class="${d[0] ? 'y' : ''}" style="height:${Math.max(9, (d[0] / mx) * 100)}%" title="${d[0]}"></i>`).join('')}</div><p class="muted">You wrote ${ow}% of your code yourself.</p>`;
    const q = (s, f) => {
      const b = $(s, e);
      if (b) b.onclick = f;
    };
    q('[data-five]', five);
    q('[data-place]', placement);
    $$('.weak', e).forEach(w => {
      $('[data-d]', w).onclick = () => drillTrap(w.dataset.t);
      $('[data-s]', w).onclick = () => {
        forgive(M, w.dataset.t);
        keep();
        dot();
        side('learn', true);
      };
    });
    $$('.proj', e).forEach(
      b =>
        (b.onclick = () => {
          const i = b.dataset.q;
          QUESTS[i] ? startQuest(i) : openFile(S.made.find(m => m.id === i).file);
        }),
    );
    $$('[data-make]', e).forEach(
      b =>
        (b.onclick = () => {
          const w = $('#wish').value.trim();
          w ? make(w, b.dataset.make) : $('#wish').focus();
        }),
    );
  }
  if (k === 'past') {
    e.innerHTML =
      '<h2>Time machine</h2><p class="muted">' +
      (cur ? 'Every version of this file. Nothing is ever lost.' : 'Open a file first.') +
      '</p><div class="L"></div>';
    if (cur)
      api('/past', { name: cur }).then(r => {
        if (S.side !== 'past') return;
        const L = r.at.reverse(),
          d = t => {
            const x = new Date(t),
              s = (Date.now() - t) / 6e4;
            return s < 1
              ? 'just now'
              : s < 60
                ? `${Math.round(s)} min ago`
                : x.toDateString() === new Date().toDateString()
                  ? x.toTimeString().slice(0, 5)
                  : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) +
                    ' ' +
                    x.toTimeString().slice(0, 5);
          };
        $('.L', e).innerHTML =
          L.map(t => `<button class="fi" data-at="${t}"><span>${d(t)}</span></button>`).join('') ||
          '<p class="muted">Nothing yet.</p>';
        $$('[data-at]', e).forEach(
          b =>
            (b.onclick = async () => {
              $$('.fi', e).forEach(x => x.classList.toggle('on', x === b));
              try {
                pastView((await api('/past', { name: cur, at: +b.dataset.at })).text);
              } catch (x) {
                toast(x.message);
              }
            }),
        );
      });
  }
  if (k === 'set') {
    const sw = (n, t) =>
        `<div class="setrow"><span>${t}</span><button class="sw" role="switch" aria-label="${t}" aria-checked="${!!n}"></button></div>`,
      s = S.set;
    e.innerHTML = `<h2>Setup</h2>${sw(!s.mute, 'Sounds')}${sw(!s.calm, 'Movement and fireworks')}${sw(s.day, 'Light colours')}<div class="setrow"><span>Size of the code</span><button class="key small ghosty" data-z="-1" aria-label="Smaller">A−</button><button class="key small ghosty" data-z="1" aria-label="Bigger">A+</button></div><h3>Good to know</h3><p class="muted"><b>⌘R</b> run · <b>⌘⇧R</b> slow motion<br><b>⌘E</b> explain what I marked<br><b>⌥ and drag</b> on a number changes it live<br><b>⌥ and click</b> on a #colour picks a new one<br><b>⌘/</b> turns a line into a note<br><b>⌥↑ ⌥↓</b> moves a line<br><b>⌘F</b> find</p><h3>Learning</h3><p class="muted">What I know about you stays on this Mac.</p><button class="flat" data-forget>Forget it all</button>`;
    const B = $$('.sw', e);
    B[0].onclick = () => {
      s.mute = !s.mute;
      side('set', true);
      bell('good');
    };
    B[1].onclick = () => {
      s.calm = !s.calm;
      dress();
      side('set', true);
    };
    B[2].onclick = () => {
      s.day = !s.day;
      dress();
      side('set', true);
    };
    $$('[data-z]', e).forEach(b => (b.onclick = () => zoom(+b.dataset.z)));
    $('[data-forget]', e).onclick = () =>
      ask_(
        'Forget everything I learned about you?',
        'Your stars, weak spots and lessons start from zero. Your files stay.',
        [
          [
            'Forget it',
            () => {
              M = mind();
              S.m = M;
              keep();
              dot();
              backSky(document.body.dataset.lang);
              side('set', true);
              toast('Forgotten.');
            },
          ],
          ['Keep it'],
        ],
      );
  }
  e.scrollTop = force ? top : 0;
  keep();
}
const projBtn = (i, q, s) =>
  `<button class="proj" data-q="${i}" data-k="${q.lang}"><b>${esc(q.name)}</b>${q.about && !s ? `<span class="muted">${esc(q.about)}</span>` : ''}${s ? `<div class="steps">${q.steps.map((_, n) => `<i class="${n < s.i ? 'y' : n === s.i ? 'n' : ''}"></i>`).join('')}</div>` : ''}</button>`;
function pastView(t) {
  let e = $('#pastv');
  if (t == null) {
    e && e.remove();
    return;
  }
  if (!e) {
    e = document.createElement('div');
    e.id = 'pastv';
    e.style.cssText = 'position:absolute;inset:0;z-index:12;background:var(--deep);display:flex;flex-direction:column';
    $('#work').appendChild(e);
  }
  const nowL = new Set(ed.v.split('\n')),
    k = kind(cur);
  e.innerHTML = `<div class="row" style="padding:12px 16px"><b>An older version</b><span class="grow"></span><button class="flat">Close</button><button class="key small">Bring it back</button></div><div class="ed" style="flex:1"><div class="ed-in"><pre class="ink" style="margin:0 18px;position:static">${paint(
    k,
    t,
  )
    .map((x, i) => `<div class="${nowL.has(t.split('\n')[i]) ? '' : 'hit'}">${x || ' '}</div>`)
    .join('')}</pre></div></div>`;
  $('.flat', e).onclick = () => pastView(null);
  $('.key', e).onclick = () => {
    pastView(null);
    ed.type(t, 0, ed.v.length);
    toast('It is back. ⌘Z undoes it.');
  };
}
function dress() {
  document.body.classList.toggle('day', !!S.set.day);
  document.body.classList.toggle('calm', !!S.set.calm);
  if (native) native.postMessage({ do: 'look', day: !!S.set.day });
  document.documentElement.style.setProperty('--size', (S.set.size || 15) + 'px');
  if (ed) {
    ed.size();
    ed.draw(true);
  }
  keep();
}
const zoom = d => {
  S.set.size = Math.max(11, Math.min(26, (S.set.size || 15) + d));
  dress();
};
