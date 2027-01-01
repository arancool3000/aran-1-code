// The little one, three small bells, and fireworks. The feet are the feet of the A in the logo.
// ---- the little one. The feet are the feet of the A
function critter(mood, cls) {
  const e =
    {
      glad: '<path d="M3.7 5.9q.55-1 1.1 0M7.2 5.9q.55-1 1.1 0" stroke="#10220a" stroke-width=".5" fill="none" stroke-linecap="round"/>',
      oops: '<path d="M3.8 5l.9.9m0-.9l-.9.9M7.3 5l.9.9m0-.9l-.9.9" stroke="#10220a" stroke-width=".42" stroke-linecap="round"/>',
      hm: '<rect x="3.9" y="5.1" width=".9" height=".55" rx=".2" fill="#10220a"/><rect x="7.2" y="4.6" width=".9" height="1.1" rx=".3" fill="#10220a"/>',
    }[mood] ||
    '<g class="eye"><rect x="3.9" y="4.7" width=".95" height="1.3" rx=".35" fill="#10220a"/><rect x="7.1" y="4.7" width=".95" height="1.3" rx=".35" fill="#10220a"/></g>';
  const C = '#c4f042';
  return `<svg class="cr ${cls || ''}" viewBox="0 0 12 12" aria-hidden="true"><rect x="5" y="0" width="2" height="2.08" fill="${C}"/><rect x="4" y="2" width="4" height="2.08" fill="${C}"/><rect x="3" y="4" width="6" height="2.08" fill="${C}"/><rect x="2" y="6" width="8" height="2.08" fill="${C}"/><g class="l"><rect x="1" y="8" width="4" height="2.08" fill="${C}"/><rect x="0" y="10" width="4" height="2" fill="${C}"/></g><g class="r"><rect x="7" y="8" width="4" height="2.08" fill="${C}"/><rect x="8" y="10" width="4" height="2" fill="${C}"/></g>${e}</svg>`;
}
// ---- sound: three small bells, nothing that plays by itself
let AC = null;
function bell(k) {
  if (QUIET || S.set.mute) return;
  try {
    AC = AC || new AudioContext();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime,
      N = { good: [660, 880], star: [523, 659, 784, 1047], oops: [233, 196], tick: [740] }[k];
    N.forEach((f, i) => {
      const o = AC.createOscillator(),
        g = AC.createGain(),
        a = t + i * 0.075;
      o.type = k === 'oops' ? 'sine' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, a);
      g.gain.linearRampToValueAtTime(k === 'oops' ? 0.05 : 0.075, a + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, a + 0.38);
      o.connect(g).connect(AC.destination);
      o.start(a);
      o.stop(a + 0.4);
    });
  } catch (e) {}
}
// ---- fireworks. They only cost something while they fly
const sky = { p: [], on: false };
function sparks(x, y, colour, n) {
  if (S.set.calm || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = $('#sparks'),
    d = Math.min(2, devicePixelRatio || 1);
  if (!sky.on) {
    c.width = innerWidth * d;
    c.height = innerHeight * d;
  }
  for (let i = 0; i < (n || 70); i++) {
    const a = Math.random() * 6.283,
      v = (2 + Math.random() * 6.5) * (i % 3 ? 1 : 0.55);
    sky.p.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 1.5,
      l: 1,
      f: 0.011 + Math.random() * 0.012,
      c: i % 5 ? colour : '#fff',
      s: 1.6 + Math.random() * 2.6,
    });
  }
  if (sky.on) return;
  sky.on = true;
  const g = c.getContext('2d');
  let t = performance.now();
  const go = u => {
    const k = Math.min(3, (u - t) / 16.7);
    t = u;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    sky.p = sky.p.filter(p => p.l > 0);
    for (const p of sky.p) {
      const ox = p.x,
        oy = p.y;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.vx *= Math.pow(0.965, k);
      p.vy = p.vy * Math.pow(0.965, k) + 0.085 * k;
      p.l -= p.f * k;
      g.globalAlpha = Math.max(0, p.l);
      g.strokeStyle = p.c;
      g.lineWidth = p.s * p.l;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(ox - p.vx, oy - p.vy);
      g.lineTo(p.x, p.y);
      g.stroke();
    }
    g.globalAlpha = 1;
    if (sky.p.length) requestAnimationFrame(go);
    else {
      sky.on = false;
      g.clearRect(0, 0, innerWidth, innerHeight);
    }
  };
  requestAnimationFrame(go);
}
const sparkAt = (e, c, n) => {
  const r = e.getBoundingClientRect();
  sparks(r.left + r.width / 2, r.top + Math.min(r.height / 2, 120), c, n);
};
