// The ground everything stands on: the engine's door (api), what is remembered (S), what is open right now.
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)],
  KEY = location.hash.slice(1).split('&')[0],
  QUIET = /quiet/.test(location.hash),
  now = () => Date.now() + (window.SKIP || 0);
history.replaceState(null, '', location.pathname);
const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.app;
if (native) document.documentElement.classList.add('native');
async function api(p, b) {
  let r;
  try {
    r = await fetch(p, {
      method: 'POST',
      headers: { 'X-Key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(b || {}),
    });
  } catch (e) {
    throw new Error('The engine does not answer. Close the app and open it again.');
  }
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'That did not work.');
  return j;
}
const ALL = Object.values(STARS).flat();
for (const s of ALL) s.key = s.lang + '.' + s.id;
const star_ = Object.fromEntries(ALL.map(s => [s.key, s]));
const LANG = { py: 'Python', html: 'HTML', css: 'CSS', js: 'JavaScript' };
const TINT = { py: '#ffd447', html: '#ff8261', css: '#56ccf5', js: '#b9f24a' };
let S = { set: {} },
  M = mind(),
  ed,
  page,
  con,
  film,
  cur = '',
  files = [],
  open = {},
  stamps = {},
  run = null,
  last = {},
  busyAi = null,
  T = {},
  errs = [],
  trouble = null,
  tip = null,
  wandOn = false,
  about = {};
const later = (k, ms, f) => {
    clearTimeout(T[k]);
    T[k] = setTimeout(f, ms);
  },
  kind = n =>
    ({ py: 'py', html: 'html', htm: 'html', css: 'css', js: 'js' })[n.split('.').pop().toLowerCase()] || 'txt';
const keep = () =>
  later('keep', 500, () => {
    S.m = M;
    api('/keep', { state: S }).catch(e => toast(e.message));
  });
function toast(t, ms) {
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('up');
  later('toast', ms || Math.max(2200, t.length * 62), () => e.classList.remove('up'));
}
