// Sentences with code words in them, and talking with Aran-1.
const inline = t =>
  esc(t)
    .replace(/``([^\n]+?)``|`([^`\n]+)`/g, (m, a, b) => `<code class="in">${a || b}</code>`)
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\s][^*\n]*)\*(?=[\s).,!?]|$)/g, '$1<i>$2</i>');
const prose = t => inline(t);
const code_ = (c, l) =>
  `<pre class="code ink">${paint(l || 'py', c.replace(/\n$/, ''))
    .map(x => `<div>${x || ' '}</div>`)
    .join('')}</pre>`;
function md(t, l) {
  let h = '';
  t.split(/```/).forEach((p, i) => {
    if (i % 2) {
      const m = /^(\w+)?\n?([\s\S]*)$/.exec(p),
        k = { python: 'py', javascript: 'js', html: 'html', css: 'css', js: 'js', py: 'py' }[
          (m[1] || '').toLowerCase()
        ];
      h += code_(k || !m[1] ? m[2] : p, k || l);
    } else
      h += p
        .split(/\n{2,}/)
        .filter(x => x.trim())
        .map(x =>
          /^\s*[-*•] /m.test(x)
            ? '<p>' +
              x
                .trim()
                .split('\n')
                .map(y => inline(y.replace(/^\s*[-*•] /, '• ')))
                .join('<br>') +
              '</p>'
            : `<p>${inline(x.trim().replace(/^#+ /gm, ''))}</p>`,
        )
        .join('');
  });
  return h;
}
/** Asks Aran-1. on(text so far) while it comes in */
async function think(b, on, own) {
  if (!own) {
    if (busyAi) busyAi.abort();
    busyAi = new AbortController();
  }
  const a = own || busyAi;
  let t = '',
    bad = '';
  try {
    const r = await fetch('/ai', {
      method: 'POST',
      signal: a.signal,
      headers: { 'X-Key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(b),
    });
    const R = r.body.getReader(),
      D = new TextDecoder();
    let q = '';
    while (true) {
      const { done, value } = await R.read();
      if (done) break;
      q += D.decode(value, { stream: true });
      let i;
      while ((i = q.indexOf('\n\n')) >= 0) {
        const e = JSON.parse(q.slice(6, i));
        q = q.slice(i + 2);
        if (e.error) bad = e.error;
        if (e.note && !t && on) on('', e.note); // it is still waking up
        if (e.t) {
          t += e.t;
          on && on(t);
        }
      }
    }
  } catch (e) {
    if (a.signal.aborted) return null;
    bad = 'Aran-1 cannot be reached right now.';
  } finally {
    if (busyAi === a) busyAi = null;
  }
  if (bad && !t) throw new Error(bad);
  return t;
}
const who = () =>
  words(
    M,
    x => (star_[x] || {}).name || x,
    k => (TRAPS[k] || {}).name || k,
    now(),
  );
