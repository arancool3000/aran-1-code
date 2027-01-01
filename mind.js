// What the app believes about you. Two questions, kept apart: how well do you know an idea, and which mistakes keep coming back?
//
// An idea ("star") has a chance p that you know it, from 0 to 1. Every answer and every line that works moves it (Bayesian knowledge tracing):
// a right answer that could be luck moves it a little, code you wrote yourself that runs moves it a lot. One mistake in something you clearly know hardly counts.
//
// A mistake ("trap") is judged when it is over. Put right quickly, alone, in something you know: a one-off, and it is not held against you.
// Slow, with help, or again and again: a weak spot. A weak spot comes back as exercises after 10 minutes, a day and four days, and only then it is gone.
const MIN = 60e3,
  DAY = 864e5;
const HOW = {
  use: { g: 0.35, s: 0.08 },
  pick: { g: 0.34, s: 0.1 },
  type: { g: 0.1, s: 0.12 },
  fix: { g: 0.12, s: 0.12 },
  write: { g: 0.04, s: 0.15 },
  shown: { g: 0.85, s: 0.05 },
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function mind(o) {
  o = o || {};
  return Object.assign(o, {
    v: 1,
    stars: o.stars || {},
    traps: o.traps || {},
    open: null,
    days: o.days || {},
    right: o.right || 0,
    own: o.own || 0,
    given: o.given || 0,
  });
}
const star = (m, id) => m.stars[id] || (m.stars[id] = { p: 0.12, n: 0, ok: 0, gap: 0, due: 0, at: 0 });
/** One piece of evidence about an idea. how: use, pick, type, fix, write or shown */
function learn(m, id, ok, how, now, fresh) {
  const s = star(m, id),
    k = HOW[how],
    p = clamp(s.p, 0.02, 0.985);
  let q = ok ? (p * (1 - k.s)) / (p * (1 - k.s) + (1 - p) * k.g) : (p * k.s) / (p * k.s + (1 - p) * (1 - k.g));
  if (how === 'use' && now - (s.used || 0) < 3 * MIN) return s; // the same line running ten times is not ten proofs
  if (how === 'use') s.used = now;
  q += (1 - q) * (ok ? 0.12 : 0.05);
  s.p = clamp(q, 0.02, 0.985);
  s.n++;
  s.at = now;
  if (ok) {
    s.ok++;
    m.right++;
  }
  if (how !== 'use' && how !== 'shown') {
    // when to ask again: later and later, or soon
    s.gap = ok ? (s.gap ? Math.min(s.gap * 2.5, 120 * DAY) : fresh ? 10 * MIN : DAY) : 10 * MIN;
    s.due = now + s.gap;
    s.asked = now;
  } else if (!s.due && ok && s.p > 0.3) s.due = now + (s.gap = 4 * MIN);
  const d = new Date(now - new Date(now).getTimezoneOffset() * MIN).toISOString().slice(0, 10);
  m.days[d] = (m.days[d] || 0) + 1;
  return s;
}
/** How sure is it today? What you do not use fades slowly */
const now_ = (s, now) =>
  s ? s.p * Math.pow(2, -Math.max(0, now - Math.max(s.at, 0)) / Math.max(20 * DAY, (s.gap || 0) * 4)) : 0;
const level = (m, id, now) => {
  const s = m.stars[id];
  if (!s) return 0;
  const p = now_(s, now);
  return p > 0.88 && s.ok >= 3 ? 3 : p > 0.6 ? 2 : s.n ? 1 : 0;
};
const trap = (m, k) => m.traps[k] || (m.traps[k] = { hits: [], slips: [], state: '', step: 0, due: 0 });
/** Something went wrong. It is only judged later, by solved() */
function trip(m, kind, starId, line, now, typo) {
  if (m.open && m.open.kind === kind) return m.open; // still the same trouble
  if (m.open) solved(m, now, true);
  return (m.open = {
    kind,
    star: starId,
    line: (line || '').trim().slice(0, 120),
    at: now,
    helped: false,
    tries: 0,
    typo: !!typo,
    p: now_(m.stars[starId], now),
  });
}
const helped = m => {
  if (m.open) m.open.helped = true;
};
/** It is gone. Was it a one-off, or does it say something about you? Returns {kind, slip, weak, again} */
function solved(m, now, left) {
  const o = m.open;
  if (!o) return null;
  m.open = null;
  const t = trap(m, o.kind),
    secs = (now - o.at) / 1000,
    old = x => now - x.at < 21 * DAY;
  t.star = o.star;
  t.hits = t.hits.filter(old);
  t.slips = t.slips.filter(old);
  const quick = secs < 60 && !o.helped && o.tries < 2 && !left,
    known = o.p > 0.5 || o.typo,
    hit = { at: now, line: o.line, secs: Math.round(secs), helped: o.helped };
  const slip = (quick && known) || (o.typo && !o.helped && secs < 300);
  if (left && secs < 20) return null; // gone before it could mean anything
  if (slip) {
    t.slips.push(hit);
    const often = t.slips.filter(x => now - x.at < 14 * DAY).length >= (o.typo ? 6 : 3);
    if (!often) return { kind: o.kind, slip: true, weak: t.state === 'weak' };
    t.hits.push(...t.slips.splice(0));
  } // three "one-offs" are not one-offs
  else {
    t.hits.push(hit);
    learn(m, o.star, false, 'write', now);
  }
  const apart = t.hits.filter((x, i) => !i || x.at - t.hits[i - 1].at > 90e3 || x.line !== t.hits[i - 1].line).length,
    was = t.state;
  if (apart >= 2 || (o.helped && secs > 240 && t.hits.length >= 2)) {
    if (was !== 'weak') t.since = now;
    t.state = 'weak';
    t.step = 0;
    t.due = now + 3 * MIN;
    return { kind: o.kind, slip: false, weak: true, again: was === 'gone', fresh: was !== 'weak' };
  }
  if (was === 'weak') {
    t.step = 0;
    t.due = now + 3 * MIN;
  } else t.state = 'watch';
  return { kind: o.kind, slip: false, weak: t.state === 'weak' };
}
/** "That was only a slip": your word counts more than the sums */
function forgive(m, kind) {
  const t = trap(m, kind);
  t.slips.push(
    ...t.hits
      .splice(0)
      .map(x => Object.assign(x, { said: true }))
      .slice(-2),
  );
  t.state = '';
  t.step = 0;
  t.due = 0;
}
const STEPS = [10 * MIN, DAY, 4 * DAY];
/** An exercise about a weak spot */
function drilled(m, kind, ok, now) {
  const t = trap(m, kind);
  if (!ok) {
    t.step = 0;
    t.due = now + 4 * MIN;
    t.state = 'weak';
    return 'weak';
  }
  if (now < t.due - MIN && t.step > 0) return t.state; // right again too soon proves nothing new
  if (t.step >= STEPS.length) {
    t.state = 'gone';
    t.hits = [];
    t.slips = [];
    t.due = 0;
    return 'gone';
  }
  t.due = now + STEPS[t.step++];
  return t.state;
}
/** Used it right in real code: a weak spot heals a little faster */
function clean(m, starId, now) {
  const o = [];
  for (const k in m.traps) {
    const t = m.traps[k];
    if (t.star !== starId) continue;
    if (t.state === 'watch' && now - (t.hits.at(-1) || { at: 0 }).at > 10 * MIN) {
      t.good = (t.good || 0) + 1;
      if (t.good >= 3) {
        t.state = '';
        t.good = 0;
        t.slips.push(...t.hits.splice(0));
        o.push(k);
      }
    }
  }
  return o;
}
const weak = m =>
  Object.keys(m.traps)
    .filter(k => m.traps[k].state === 'weak')
    .sort((a, b) => m.traps[b].hits.length - m.traps[a].hits.length);
const slips = m => Object.values(m.traps).reduce((n, t) => n + t.slips.length, 0);
/** What is best now? order: the ideas from easy to hard. here: ideas that are in the open file */
function next(m, order, now, here) {
  const o = [];
  for (const k of weak(m)) if (m.traps[k].due <= now) o.push({ do: 'trap', id: k, w: 100 + m.traps[k].hits.length });
  for (const id of order) {
    const s = m.stars[id];
    if (s && s.due && s.due <= now && s.n)
      o.push({ do: 'recall', id, w: 60 + Math.min(20, (now - s.due) / DAY) + (1 - s.p) * 20 });
  }
  let ahead = 0;
  for (const id of order) {
    if (level(m, id, now) < 2 && !(m.stars[id] || {}).lesson) {
      o.push({ do: 'lesson', id, w: 50 - ahead * 4 + ((here || []).includes(id) ? 6 : 0) });
      if (++ahead >= 4) break;
    }
  }
  return o.sort((a, b) => b.w - a.w);
}
/** Five good minutes: weak spots first, then something that is about to fade, then something new */
function session(m, order, now, here) {
  const L = next(m, order, now, here),
    t = L.filter(x => x.do === 'trap').slice(0, 2),
    r = L.filter(x => x.do === 'recall').slice(0, 3 - Math.min(1, t.length)),
    n = L.filter(x => x.do === 'lesson').slice(0, t.length > 1 ? 0 : 1);
  return [...t, ...r, ...n];
}
/** The short check at the start: half way first, then harder or easier. Returns the next idea, or null when it knows enough */
function place(m, order, asked) {
  let lo = 0,
    hi = order.length - 1;
  for (const [id, ok] of asked) {
    const i = order.indexOf(id);
    if (ok) lo = Math.max(lo, i + 1);
    else hi = Math.min(hi, i - 1);
  }
  if (asked.length >= 7 || lo > hi) return null;
  let i = (lo + hi) >> 1;
  const done = new Set(asked.map(x => x[0]));
  while (done.has(order[i]) && i < hi) i++;
  return done.has(order[i]) ? null : order[i];
}
function placed(m, order, asked, now) {
  // easier than what you know: probably known. It is only a guess, so it is asked again
  let top = -1;
  const wrong = new Set(asked.filter(x => !x[1]).map(x => x[0]));
  for (const [id, ok] of asked) if (ok) top = Math.max(top, order.indexOf(id));
  order.forEach((id, i) => {
    const s = star(m, id);
    if (i < top && !wrong.has(id)) {
      s.p = Math.max(s.p, 0.72);
      s.n = Math.max(s.n, 1);
      s.at = now;
      if (!s.due) {
        s.gap = 2 * DAY;
        s.due = now + (1 + (i % 4)) * DAY;
      }
    }
  });
  m.placed = now;
}
/** In words, for the AI */
function words(m, name, trapName, now) {
  const k = Object.keys(m.stars),
    a = k.filter(x => level(m, x, now) >= 2).map(name),
    w = weak(m).map(trapName);
  return (
    (a.length ? `They already know: ${a.slice(0, 24).join(', ')}. ` : '') +
    (w.length ? `Their weak spots, so be extra clear there: ${w.join('; ')}. ` : '')
  );
}
if (typeof module !== 'undefined')
  module.exports = {
    mind,
    learn,
    level,
    trip,
    helped,
    solved,
    forgive,
    drilled,
    clean,
    weak,
    slips,
    next,
    session,
    place,
    placed,
    words,
    now_,
    trap,
    star,
    MIN,
    DAY,
  };
