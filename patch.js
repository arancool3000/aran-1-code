// Putting code from Aran-1 into your file at the right place: it may be a new piece, one repaired line, or the whole file again.

/** How alike are two lines? 1 is the same, 0 is nothing in common */
function alike(a, b) {
  a = a.trim();
  b = b.trim();
  if (a === b) return 1;
  if (!a || !b) return 0;
  const pairs = t => {
      const m = new Map();
      for (let i = 0; i < t.length - 1; i++) m.set(t.slice(i, i + 2), (m.get(t.slice(i, i + 2)) || 0) + 1);
      return m;
    },
    A = pairs(a.replace(/\s+/g, ' ')),
    B = pairs(b.replace(/\s+/g, ' '));
  let same = 0,
    all = 0;
  for (const [k, n] of A) {
    same += Math.min(n, B.get(k) || 0);
    all += n;
  }
  for (const n of B.values()) all += n;
  return all ? (2 * same) / all : 0;
}
/** Lines that say nothing about the place: empty ones and lonely brackets */
const dull = l => !/[\w]/.test(l) || /^\s*(else:|try:|\}\s*else\s*\{|<\/?(style|script|ul|div)>)\s*$/.test(l);

/**
 * Where does the new code go? Returns {from, to, lines}: lines from..to (counted from 0, without to) of the file
 * are replaced by these lines. from === to means: put in between. at: the line of the cursor. bad: the line with the mistake.
 */
function putAt(file, code, at, bad) {
  const F = file.split('\n'),
    C = code.replace(/^\n+|\s+$/g, '').split('\n');
  // 1. lines that are in both: the longest row of them that keeps its order
  const n = F.length,
    m = C.length,
    T = Array.from({ length: n + 1 }, () => new Int32Array(m + 1)),
    hit = (i, j) => !dull(C[j]) && F[i].trim() === C[j].trim();
  if (n * m < 4e6)
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--) T[i][j] = hit(i, j) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const M = [];
  for (let i = 0, j = 0; i < n && j < m;)
    if (hit(i, j)) M.push([i++, j++]);
    else if (T[i + 1][j] >= T[i][j + 1]) i++;
    else j++;
  const shift = (lines, by) =>
      lines.map(l => (by > 0 && l ? ' '.repeat(by) + l : by < 0 ? l.replace(new RegExp(`^ {0,${-by}}`), '') : l)),
    ind = l => /^\s*/.exec(l)[0].length;
  if (M.length) {
    let [a, ja] = M[0],
      [b, jb] = M[M.length - 1];
    const new_ = shift(C, ind(F[a]) - ind(C[ja]));
    // before the first common line: what it replaces looks alike, everything else is new
    while (ja > 0 && a > 0 && !dull(F[a - 1]) && alike(F[a - 1], C[ja - 1]) > 0.55) {
      a--;
      ja--;
    }
    b++;
    jb++;
    while (jb < m && b < n && !dull(F[b]) && alike(F[b], C[jb]) > 0.55) {
      b++;
      jb++;
    }
    // closing brackets that the file already has
    while (jb < m && b < n && dull(C[jb]) && C[jb].trim() && F[b].trim() === C[jb].trim()) {
      b++;
      jb++;
    }
    return trimmed(F, a, b, new_);
  }
  // 2. nothing in common, but a line that is nearly the same: that one was repaired
  let best = bad == null ? 0.85 : 0.6, // without a mistake to repair it must be almost the same line
    w = -1,
    k = 0;
  C.forEach((c, j) =>
    F.forEach((f, i) => {
      const s = dull(c) ? 0 : alike(f, c) + (i === bad ? 0.15 : 0);
      if (s > best) {
        best = s;
        w = i;
        k = j;
      }
    }),
  );
  if (w >= 0) return trimmed(F, w, w + 1, shift(C, ind(F[w]) - ind(C[k])));
  // 3. something new: under the line of the cursor, as deep as that line
  const l = F[at] || '',
    deep = /:\s*(#.*)?$/.test(l) ? ind(l) + 4 : ind(l),
    lines = shift(C, deep - ind(C[0]));
  return l.trim() ? { from: at + 1, to: at + 1, lines } : { from: at, to: at + 1, lines };
}
/** Without the lines at both ends that stay the same */
function trimmed(F, from, to, lines) {
  lines = [...lines];
  while (from < to && lines.length && F[from] === lines[0]) {
    from++;
    lines.shift();
  }
  while (to > from && lines.length && F[to - 1] === lines[lines.length - 1]) {
    to--;
    lines.pop();
  }
  return { from, to, lines };
}
if (typeof module !== 'undefined') module.exports = { alike, putAt };
