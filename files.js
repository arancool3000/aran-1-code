// Files, tabs, and the first screen.
async function list() {
  const r = await api('/files');
  files = r.files;
  if (S.side === 'files') side('files', true);
}
async function openFile(n) {
  try {
    if (open[n] == null) {
      const r = await api('/read', { name: n });
      open[n] = r.text;
      stamps[n] = r.stamp;
    }
  } catch (e) {
    toast(e.message);
    S.tabs = (S.tabs || []).filter(x => x !== n);
    tabs();
    return;
  }
  if (cur && cur !== n) {
    (S.sel = S.sel || {})[cur] = ed.line;
    await saveNow();
    M.open = null; // leaving a mistake is not repairing it: no verdict
  }
  pastView(null);
  cur = n;
  S.cur = n;
  S.tabs = S.tabs || [];
  if (!S.tabs.includes(n)) S.tabs.push(n);
  if (S.tabs.length > 9)
    S.tabs.splice(
      S.tabs.findIndex(x => x !== n),
      1,
    );
  errs = [];
  trouble = null;
  tip = null;
  dropAll();
  const k = kind(n);
  tint(k === 'txt' ? 'py' : k);
  ed.set(open[n], k);
  document.body.classList.remove('home');
  $('#hello').hidden = true;
  $('#foot').hidden = false;
  ed.t.disabled = false;
  tabs();
  stage();
  S.sel && S.sel[n] && ed.goto(Math.min(S.sel[n], ed.v.split('\n').length));
  ed.t.focus({ preventScroll: true });
  ed.moved();
  quest();
  idle();
  keep();
  if (S.side === 'files' || S.side === 'past') side(S.side, true);
}
const tint = k => {
  document.body.dataset.lang = k;
  backSky(k);
};
function tabs() {
  $('#tabs').innerHTML = (S.tabs || [])
    .map(
      n =>
        `<button class="tab ${n === cur ? 'on' : ''}" role="tab" aria-selected="${n === cur}" data-n="${esc(n)}" data-k="${kind(n)}" title="${esc(n)}"><i></i><span>${esc(n.split('/').pop())}</span><b data-x="1" title="Close">×</b></button>`,
    )
    .join('');
  const k = kind(cur || 'x');
  $('#run').hidden = !cur || k === 'txt';
  $('#slow').hidden = k !== 'py';
  $('#wand').hidden = k !== 'html';
}
async function closeTab(n) {
  if (n === cur) await saveNow();
  S.tabs = S.tabs.filter(x => x !== n);
  delete open[n];
  if (n === cur) {
    cur = '';
    if (S.tabs.length) return openFile(S.tabs[S.tabs.length - 1]);
    hello();
  }
  tabs();
  keep();
}
async function saveNow() {
  clearTimeout(T.save);
  const n = cur;
  if (!n || open[n] == null || T.saved === n + open[n]) return;
  const t = open[n];
  try {
    const r = await api('/write', { name: n, text: t, stamp: stamps[n] });
    stamps[n] = r.stamp;
    T.saved = n + t;
    $('#where').dataset.s = '1';
  } catch (e) {
    if (e.message === 'changed') clash(n);
    else toast(e.message);
  }
}
function clash(n) {
  ask_(
    `${n.split('/').pop()} was changed outside of this app.`,
    'Which one do you want to keep? The other one stays in the time machine.',
    [
      [
        'Keep mine',
        async () => {
          const r = await api('/read', { name: n });
          stamps[n] = r.stamp;
          T.saved = '';
          saveNow();
        },
      ],
      [
        'Take the other one',
        async () => {
          const r = await api('/read', { name: n });
          open[n] = r.text;
          stamps[n] = r.stamp;
          if (n === cur) {
            ed.set(r.text);
            stage();
          }
        },
      ],
    ],
  );
}
function ask_(h, p, B, body, after) {
  const e = document.createElement('div');
  e.className = 'ask-box';
  e.innerHTML = `<div class="ask-in" role="dialog" aria-modal="true"><h2>${esc(h)}</h2>${p ? `<p class="muted">${esc(p)}</p>` : ''}${body || ''}<div class="row">${B.map((b, i) => `<button class="key ${i === B.length - 1 ? '' : 'ghosty'}" data-i="${i}">${esc(b[0])}</button>`).join('')}</div></div>`;
  document.body.appendChild(e);
  const end = () => e.remove();
  e.onclick = async q => {
    if (q.target === e) return end();
    const b = q.target.closest('[data-i]');
    if (!b) return;
    const r = B[+b.dataset.i][1] && (await B[+b.dataset.i][1](e));
    if (r !== false) end();
  };
  e.onkeydown = q => {
    q.stopPropagation();
    if (q.key === 'Escape') end();
    if (q.key === 'Enter' && q.target.tagName === 'INPUT') $('.row .key:last-child', e).click();
  };
  after && after(e);
  const f = $('input', e) || $('.row .key:last-child', e);
  f && f.focus();
  return e;
}
function newFile(k0) {
  let k = k0 || (['py', 'html'].includes(kind(cur)) ? kind(cur) : 'py');
  ask_(
    'A new file',
    '',
    [
      ['Cancel'],
      [
        'Make it',
        async e => {
          let n = $('input', e)
            .value.trim()
            .replace(/\.(py|html?|css|js)$/i, '')
            .replace(/[/\\:]+/g, '-')
            .replace(/^\.+/, '');
          if (!n) {
            $('input', e).focus();
            return false;
          }
          n += '.' + k;
          try {
            const r = await api('/write', { name: n, text: '', fresh: true });
            open[n] = '';
            stamps[n] = r.stamp;
            await list();
            openFile(n);
          } catch (x) {
            toast(x.message);
            return false;
          }
        },
      ],
    ],
    `<input class="field" placeholder="Its name" maxlength="60" aria-label="Name"><div class="kinds">${Object.keys(LANG)
      .map(x => `<button data-k="${x}" class="${x === k ? 'on' : ''}">${LANG[x]}</button>`)
      .join('')}</div>`,
    e => {
      $$('.kinds button', e).forEach(
        b =>
          (b.onclick = q => {
            q.stopPropagation();
            k = b.dataset.k;
            $$('.kinds button', e).forEach(x => x.classList.toggle('on', x === b));
            $('input', e).focus();
          }),
      );
    },
  );
}
function hello() {
  tint('py');
  document.body.classList.add('home');
  S.side = '';
  $('#side').hidden = true;
  $$('#rail button').forEach(b => b.classList.remove('on'));
  $('#hello').hidden = false;
  $('#foot').hidden = true;
  ed.set('', 'py');
  ed.t.disabled = true;
  dropAll();
  stageOff();
  const k = !M.placed;
  $('#hello').innerHTML =
    homeSky() +
    `<div class="hi"><div class="big">${critter('glad', 'happy')}</div><h1>${S.greeted ? 'What shall we make?' : 'Hi! I am Aran-1.'}</h1><p>${S.greeted ? 'Pick one, or open a file on the left.' : 'You write the code. I walk along, say what each line does, and teach you the next thing right when you need it. I also remember what you find hard.'}</p><div class="pick">
<button data-k="html" data-go="page"><b>My first website</b><span>HTML, CSS and JavaScript from zero. ${doneOf('page')}</span></button><button data-k="py" data-go="battle"><b>Monster battle</b><span>A fighting game in Python, a level up for you. ${doneOf('battle')}</span></button><button data-k="js" data-go="new"><b>An empty file</b><span>You know what you want.</span></button><button data-k="css" data-go="${k ? 'place' : 'five'}"><b>${k ? 'Find my level' : 'Five good minutes'}</b><span>${k ? 'A few short questions, so that I skip what you already know.' : 'Practice, chosen for you.'}</span></button></div></div>`;
  S.greeted = 1;
  tabs();
  keep();
  $('#cards').innerHTML = '';
  idle();
}
const doneOf = q => {
  const s = S.quests && S.quests[q];
  return s ? `Step ${Math.min(s.i + 1, QUESTS[q].steps.length)} of ${QUESTS[q].steps.length}.` : '';
};
