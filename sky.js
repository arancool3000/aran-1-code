// Your sky: every idea is a star.
const SHAPE = {
  py: [
    [0.1, 0.62],
    [0.16, 0.36],
    [0.3, 0.24],
    [0.43, 0.36],
    [0.5, 0.58],
    [0.62, 0.72],
    [0.76, 0.62],
    [0.8, 0.4],
    [0.9, 0.26],
  ],
  html: [
    [0.36, 0.2],
    [0.12, 0.5],
    [0.36, 0.8],
    [0.52, 0.86],
    [0.6, 0.14],
    [0.64, 0.2],
    [0.88, 0.5],
    [0.64, 0.8],
  ],
  css: [
    [0.5, 0.12],
    [0.28, 0.42],
    [0.2, 0.62],
    [0.32, 0.84],
    [0.5, 0.9],
    [0.68, 0.84],
    [0.8, 0.62],
    [0.72, 0.42],
    [0.5, 0.12],
  ],
  js: [
    [0.62, 0.08],
    [0.3, 0.5],
    [0.5, 0.5],
    [0.36, 0.92],
    [0.74, 0.4],
    [0.53, 0.4],
    [0.62, 0.08],
  ],
};
function spots(l) {
  if (l === 'html')
    return [
      [0.32, 0.12],
      [0.19, 0.31],
      [0.06, 0.5],
      [0.19, 0.69],
      [0.32, 0.88],
      [0.68, 0.12],
      [0.81, 0.31],
      [0.94, 0.5],
      [0.81, 0.69],
      [0.68, 0.88],
    ];
  const P = SHAPE[l],
    n = STARS[l].length,
    D = [0];
  for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const loop = l === 'css' || l === 'js',
    o = [];
  for (let i = 0; i < n; i++) {
    const d = (D[D.length - 1] * i) / (loop ? n : n - 1);
    let k = 1;
    while (k < D.length - 1 && D[k] < d) k++;
    const t = (d - D[k - 1]) / (D[k] - D[k - 1] || 1);
    o.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t]);
  }
  return o;
}
const lines_ = (l, P) =>
  'M' +
  P.map((p, i) => (i ? (l === 'html' && i === 5 ? 'M' : 'L') : '') + p.map(v => v.toFixed(0)).join(' ')).join('') +
  (l === 'css' || l === 'js' ? 'Z' : '');
const starSvg = (x, y, r, f, o) => {
  let p = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2,
      q = i % 2 ? r * 0.38 : r;
    p += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
  }
  return `<path d="${p}Z" fill="${f}" opacity="${o}"/>`;
};
function homeSky() {
  const W = 1400,
    H = 820;
  let g = '',
    s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 170; i++)
    g += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H).toFixed(0)}" r="${(0.5 + rnd() * 1.2).toFixed(1)}" fill="var(--soft)" opacity="${(0.15 + rnd() * 0.45).toFixed(2)}"/>`;
  const Z = { py: [1020, 30, 360, 290], html: [45, 60, 190, 180], css: [45, 570, 125, 165], js: [1250, 540, 120, 190] };
  for (const l in Z) {
    const [x, y, w, h] = Z[l],
      P = spots(l).map(p => [x + p[0] * w, y + p[1] * h]),
      c = TINT[l];
    g +=
      `<path d="${lines_(l, P)}" fill="none" stroke="${c}" stroke-opacity=".4" stroke-width="2"/>` +
      STARS[l]
        .map((q, i) => {
          const v = level(M, q.key, now());
          return v >= 2
            ? starSvg(P[i][0], P[i][1], v === 3 ? 19 : 14, c, 1)
            : `<circle cx="${P[i][0].toFixed(0)}" cy="${P[i][1].toFixed(0)}" r="${v ? 6 : 4.5}" fill="var(--deep)" stroke="${c}" stroke-width="2"/>`;
        })
        .join('');
  }
  return `<svg class="hsky" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
function backSky(l) {
  const e = $('#back');
  if (!STARS[l]) return;
  const W = 560,
    H = 430,
    P = spots(l).map(p => [p[0] * W, p[1] * H]),
    c = TINT[l];
  e.setAttribute('viewBox', `0 0 ${W} ${H}`);
  e.innerHTML =
    `<path d="${lines_(l, P)}" fill="none" stroke="${c}" stroke-opacity=".32" stroke-width="1.5"/>` +
    STARS[l]
      .map((s, i) => {
        const v = level(M, s.key, now());
        return v >= 2
          ? starSvg(P[i][0], P[i][1], v === 3 ? 17 : 12, c, v === 3 ? 1 : 0.85)
          : `<circle cx="${P[i][0].toFixed(0)}" cy="${P[i][1].toFixed(0)}" r="${v ? 4 : 2.6}" fill="${v ? c : '#8f89c4'}" opacity="${v ? 0.7 : 0.6}"/>`;
      })
      .join('');
}
const TAG = {
  'py.var': 'x = 5',
  'py.comp': 'one-line list',
  'py.with': 'files',
  'py.def': 'function',
  'css.space': 'space',
  'css.font': 'font',
  'css.border': 'corners',
  'js.find': 'find',
  'js.click': 'click',
  'js.text': 'text',
  'js.style': 'look',
  'js.let': 'let',
  'js.tpl': '`${x}`',
  'html.class': 'class',
  'html.input': 'input box',
};
/** Where the word of a star goes: away from the line, never on it */
function word(l, P, i) {
  const n = P.length,
    loop = l === 'css' || l === 'js',
    p = P[i],
    a = P[i - 1] || (loop ? P[n - 1] : null),
    b = P[i + 1] || (loop ? P[0] : null);
  let x = 0,
    y = 0;
  if (loop || l === 'html') {
    const g = l === 'html' ? (i < 5 ? P.slice(0, 5) : P.slice(5)) : P,
      cx = l === 'html' ? (P[2][0] + P[7][0]) / 2 : g.reduce((s, q) => s + q[0], 0) / g.length,
      cy = g.reduce((s, q) => s + q[1], 0) / g.length;
    if (l === 'js') {
      const q = a || p,
        w = b || p;
      x = w[1] - q[1];
      y = q[0] - w[0];
      const k = (p[0] - cx) * x + (p[1] - cy) * y;
      if (k < 0) {
        x = -x;
        y = -y;
      }
      x += (p[0] - cx) * 0.4;
    } else {
      x = p[0] - cx;
      y = (p[1] - cy) * (l === 'html' ? 0.5 : 1);
    }
  } else {
    const q = a || p,
      w = b || p;
    x = w[1] - q[1];
    y = q[0] - w[0];
    const u = [(q[0] + w[0]) / 2 - p[0], (q[1] + w[1]) / 2 - p[1]],
      k = u[0] * x + u[1] * y;
    if (k > 0 || (Math.abs(k) < 60 && y < 0 === p[1] > P.reduce((s, z) => s + z[1], 0) / n)) {
      x = -x;
      y = -y;
    }
  }
  const d = Math.hypot(x, y) || 1;
  x /= d;
  y /= d;
  const side = Math.abs(x) > 0.45;
  return `x="${(p[0] + x * 27).toFixed(0)}" y="${(p[1] + y * (side ? 20 : 29) + 5).toFixed(0)}" style="text-anchor:${side ? (x > 0 ? 'start' : 'end') : 'middle'}"`;
}
function skyMap() {
  if (SH) SH.eds.forEach(e => e.gone());
  SH = null;
  const W = 1240,
    H = 640,
    Z = { py: [40, 40, 560, 520], html: [660, 48, 230, 210], css: [985, 40, 210, 225], js: [800, 335, 250, 250] },
    weakStars = new Set(weak(M).map(k => TRAPS[k].star)),
    n = ALL.filter(s => level(M, s.key, now()) >= 2).length;
  let g = '';
  const rnd = (() => {
    let s = 9;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  for (let i = 0; i < 130; i++)
    g += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H).toFixed(0)}" r="${(0.5 + rnd()).toFixed(1)}" fill="var(--soft)" opacity="${(0.15 + rnd() * 0.3).toFixed(2)}"/>`;
  for (const l in Z) {
    const [x, y, w, h] = Z[l],
      P = spots(l).map(p => [x + p[0] * w, y + p[1] * h]),
      c = `var(--c)`;
    g +=
      `<g data-k="${l}"><path d="${lines_(l, P)}" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="2"/><text class="name" x="${x + w * (l === 'py' ? 0.5 : 0.5)}" y="${l === 'py' ? y + h * 0.93 : y + h + (l === 'css' ? 36 : 30)}" style="fill:${c}">${LANG[l]}</text>` +
      STARS[l]
        .map((s, i) => {
          const [a, b] = P[i],
            v = level(M, s.key, now());
          return `<g class="st" data-s="${s.key}" tabindex="0" role="button" aria-label="${esc(s.name)}, ${['new', 'seen', 'known', 'known well'][v]}"><circle class="hal" cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="24" fill="${c}"/><circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="22" fill="transparent"/>${weakStars.has(s.key) ? `<circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="18" fill="none" stroke="var(--bad)" stroke-width="3" stroke-dasharray="5 5"/>` : ''}${v >= 2 ? starSvg(a, b, v === 3 ? 20 : 14, c, 1) : `<circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="${v ? 7 : 5}" fill="${v ? c : 'var(--edge)'}" stroke="${c}" stroke-width="2" opacity="${v ? 0.9 : 0.7}"/>`}<text ${word(l, P, i)}>${esc(TAG[s.key] || s.name)}</text></g>`;
        })
        .join('') +
      '</g>';
  }
  sheet.hidden = false;
  sheet.innerHTML = `<div class="sh-top"><b style="font-size:20px">Your sky</b><span class="muted">${n} of ${ALL.length} stars are lit</span><span class="grow"></span><button class="flat" data-close>Back to my code</button></div><div class="sky"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${g}</svg><div class="sky-key"><span><i style="background:var(--edge);border:2px solid var(--soft)"></i>new</span><span><i style="background:var(--warm)"></i>known</span><span><i style="border:2px dashed var(--bad)"></i>weak spot</span></div></div>`;
  $('[data-close]', sheet).onclick = closeSheet;
  const pick = k => {
    const s = star_[k],
      q = M.stars[k],
      v = level(M, k, now());
    $$('.sky-card', sheet).forEach(x => x.remove());
    const e = document.createElement('div');
    e.className = 'sky-card';
    e.dataset.k = s.lang;
    e.innerHTML = `<h2 style="color:var(--c)">${esc(s.name)}</h2><p style="margin:0 0 6px">${prose(cap(s.what))}. ${prose(cap(s.like))}.</p>${code_(s.ex, s.lang)}<p class="muted">${['You have not met it yet.', 'You have seen it. Use it once more.', 'You know this one.', 'You have this one for good.'][v]}${q && q.own ? ' You wrote it all by yourself.' : ''}${q && q.due && v ? ` I ask again ${q.due < now() ? 'soon' : when(q.due)}.` : ''}</p><div class="row"><button class="key small">${v > 1 ? 'Practise' : 'Teach me this'}</button></div>`;
    $('.sky', sheet).appendChild(e);
    $('.key', e).onclick = () => (v > 1 ? prove(k) : lesson(k));
  };
  const sv = $('.sky svg', sheet);
  sv.onclick = e => {
    const t = e.target.closest('[data-s]');
    t ? pick(t.dataset.s) : $$('.sky-card', sheet).forEach(x => x.remove());
  };
  sv.onkeydown = e => {
    const t = e.target.closest('[data-s]');
    if (t && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      pick(t.dataset.s);
    }
  };
}
