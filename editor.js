// The editor. A see-through text field lies exactly over the coloured text, so typing and selecting are the Mac's own. Undo is not: it goes word by word.
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RULES = {
  py: [
    ['com', /#[^\n]*/y],
    ['str', /[rbuRBU]?("""|''')[\s\S]*?(?:\1|$)/y],
    ['fstr', /[fF][rR]?("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/y],
    ['str', /[rbuRBU]?(?:"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/y],
    ['num', /\b\d[\d_.]*\b/y],
    [
      'key',
      /\b(?:if|elif|else|for|while|in|not|and|or|is|def|return|class|import|from|as|try|except|finally|raise|with|break|continue|pass|lambda|global|nonlocal|yield|assert|del|async|await)\b/y,
    ],
    ['lit', /\b(?:True|False|None|self)\b/y],
    [
      'def',
      /\b(?:print|input|int|float|str|len|range|list|dict|set|tuple|sum|max|min|abs|round|sorted|reversed|enumerate|zip|map|filter|open|type|isinstance|any|all|chr|ord|super|bool)\b(?=\s*\()/y,
    ],
    ['fn', /[A-Za-z_]\w*(?=\s*\()/y],
    ['gap', /_{2,}(?!\w)/y],
    ['id', /[A-Za-z_]\w*/y],
    ['op', /[-+*/%=<>!:|&^~@]+/y],
    ['br', /[()[\]{}]/y],
  ],
  js: [
    ['com', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
    ['tpl', /`(?:\\[\s\S]|[^`\\])*(?:`|$)/y],
    ['str', /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y],
    ['num', /\b\d[\d_.]*\b/y],
    [
      'key',
      /\b(?:if|else|for|while|of|in|function|return|class|new|let|const|var|try|catch|finally|throw|switch|case|break|continue|default|typeof|import|export|from|async|await|delete|do)\b/y,
    ],
    ['lit', /\b(?:true|false|null|undefined|this)\b/y],
    ['def', /\b(?:console|document|window|Math|JSON|Array|Object|String|Number|Date|localStorage)\b/y],
    ['fn', /[A-Za-z_$][\w$]*(?=\s*\()/y],
    ['gap', /_{2,}(?!\w)/y],
    ['id', /[A-Za-z_$][\w$]*/y],
    ['op', /[-+*/%=<>!:|&^~?]+/y],
    ['br', /[()[\]{}]/y],
  ],
  css: [
    ['com', /\/\*[\s\S]*?(?:\*\/|$)/y],
    ['str', /"[^"\n]*"?|'[^'\n]*'?/y],
    ['key', /@[\w-]+/y],
    ['gap', /_{2,}(?![\w-])/y],
  ],
};
const COLOURS = new Set(
  'red gold lime tomato skyblue hotpink orange yellow green blue purple pink black white gray grey silver navy teal aqua cyan magenta maroon olive coral salmon khaki violet indigo crimson turquoise orchid plum tan beige ivory lavender chocolate brown royalblue steelblue limegreen seagreen deepskyblue dodgerblue slateblue springgreen firebrick darkorange deeppink'.split(
    ' ',
  ),
);
function tokens(lang, s) {
  const o = [],
    put = (k, t) => {
      if (k === 'txt' && /__/.test(t) && t !== '__') {
        // gaps to fill in also shine in plain text
        for (const x of t.split(/(_{2,})/)) if (x) o.push([/^__/.test(x) ? 'gap' : 'txt', x]);
      } else if (t) {
        const l = o[o.length - 1];
        if (l && l[0] === k && !'colgap'.includes(k)) l[1] += t;
        else o.push([k, t]);
      }
    };
  let i = 0;
  if (lang === 'html') {
    const re = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-zA-Z!][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)(>?)/g;
    let m;
    while ((m = re.exec(s))) {
      put('txt', s.slice(i, m.index));
      i = re.lastIndex;
      if (!m[2]) {
        put('com', m[0]);
        continue;
      }
      put('br', '<' + m[1]);
      put('tag', m[2]);
      let r = m[3],
        j = 0,
        a;
      const ar = /([\w:@-]+)(\s*=\s*)?("[^"]*"?|'[^']*'?|[^\s"'>]+)?/g;
      while ((a = ar.exec(r))) {
        put('op', r.slice(j, a.index));
        j = ar.lastIndex;
        put('attr', a[1]);
        put('op', a[2] || '');
        if (a[2] && /^["']?(#[\da-f]{3,8}|[a-z]+)["']?$/i.test(a[3] || '') && /color/.test(a[1])) put('col', a[3]);
        else put('str', a[3] || '');
      }
      put('op', r.slice(j));
      put('br', m[4]);
      const t = m[2].toLowerCase();
      if (!m[1] && (t === 'style' || t === 'script') && m[4]) {
        const e = s.toLowerCase().indexOf('</' + t, i),
          end = e < 0 ? s.length : e;
        for (const x of tokens(t === 'style' ? 'css' : 'js', s.slice(i, end))) o.push(x);
        re.lastIndex = i = end;
      }
    }
    put('txt', s.slice(i));
    return o;
  }
  if (lang === 'css') {
    let inside = false,
      val = false;
    const R = RULES.css;
    outer: while (i < s.length) {
      for (const [k, re] of R) {
        re.lastIndex = i;
        const m = re.exec(s);
        if (m) {
          put(k, m[0]);
          i = re.lastIndex;
          continue outer;
        }
      }
      const c = s[i];
      if (c === '{') {
        inside = true;
        val = false;
        put('br', c);
        i++;
        continue;
      }
      if (c === '}') {
        inside = val = false;
        put('br', c);
        i++;
        continue;
      }
      if (c === ';') {
        val = false;
        put('op', c);
        i++;
        continue;
      }
      if (c === ':' && inside) {
        val = true;
        put('op', c);
        i++;
        continue;
      }
      let m;
      const at = re => {
        re.lastIndex = i;
        return (m = re.exec(s));
      };
      if (val && at(/#[\da-fA-F]{3,8}\b/y)) put('col', m[0]);
      else if (val && at(/-?\d*\.?\d+(?:px|em|rem|%|s|ms|vh|vw|fr|deg)?/y)) put('num', m[0]);
      else if (val && at(/[a-zA-Z-]+(?=\()/y)) put('fn', m[0]);
      else if (val && at(/[a-zA-Z][\w-]*/y)) put(COLOURS.has(m[0].toLowerCase()) ? 'col' : 'lit', m[0]);
      else if (inside && at(/[\w-]+/y)) put('attr', m[0]);
      else if (!inside && at(/[.#]?[\w-]+/y)) put(m[0][0] === '.' || m[0][0] === '#' ? 'fn' : 'tag', m[0]);
      else if (!inside && at(/:[\w-]+/y)) put('key', m[0]);
      else {
        put('txt', c);
        i++;
        continue;
      }
      i += m[0].length;
    }
    return o;
  }
  const R = RULES[lang];
  if (!R) return [['txt', s]];
  outer2: while (i < s.length) {
    for (const [k, re] of R) {
      re.lastIndex = i;
      const m = re.exec(s);
      if (m && m[0]) {
        i = re.lastIndex;
        if (k === 'fstr' || k === 'tpl') {
          const open = k === 'tpl' ? '${' : '{';
          let t = m[0],
            j = 0;
          while (j < t.length) {
            let a = t.indexOf(open, j);
            if (a >= 0 && k === 'fstr' && t[a + 1] === '{') {
              put('str', t.slice(j, a + 2));
              j = a + 2;
              continue;
            }
            if (a < 0) {
              put('str', t.slice(j));
              break;
            }
            const e = t.indexOf('}', a);
            put('str', t.slice(j, a));
            if (e < 0) {
              put('str', t.slice(a));
              break;
            }
            put('br', open);
            for (const x of tokens(lang, t.slice(a + open.length, e))) put(x[0], x[1]);
            put('br', '}');
            j = e + 1;
          }
        } else put(k, m[0]);
        continue outer2;
      }
    }
    put('txt', s[i++]);
  }
  return o;
}
const paint = (lang, s) => {
  const L = [''];
  for (const [k, t] of tokens(lang, s)) {
    const p = t.split('\n');
    p.forEach((x, i) => {
      if (i) L.push('');
      if (x)
        L[L.length - 1] +=
          k === 'txt'
            ? esc(x)
            : `<i class="${k}"${k === 'col' ? ` style="--c:${esc(x.replace(/["']/g, ''))}"` : ''}>${esc(x)}</i>`;
    });
  }
  return L;
};
const NOCLOSE = new Set(NOEND);
class Editor {
  constructor(box, o) {
    o = o || {};
    this.o = o;
    this.box = box;
    box.classList.add('ed');
    box.innerHTML = `<div class="ed-in"><div class="gut" aria-hidden="true"></div><div class="pad"><div class="bar" hidden></div><div class="now"></div><pre class="ink" aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" wrap="off" aria-label="${o.label || 'Code'}"></textarea><div class="lens" hidden></div><button class="chip" tabindex="-1" hidden>What does this do?</button></div></div><div class="pop" hidden role="listbox"></div>`;
    const q = s => box.querySelector(s);
    this.in = q('.ed-in');
    this.gut = q('.gut');
    this.pad = q('.pad');
    this.ink = q('.ink');
    this.t = q('textarea');
    this.pop = q('.pop');
    this.bar = q('.bar');
    this.nowEl = q('.now');
    this.lens = q('.lens');
    this.chip = q('.chip');
    this.chip.addEventListener('pointerdown', e => e.preventDefault());
    this.chip.addEventListener('click', () => {
      this.chip.hidden = true;
      this.o.ask(this.v.slice(this.t.selectionStart, this.t.selectionEnd));
    });
    this.L = [];
    this.marks = {};
    this.lang = o.lang || 'py';
    this.typed = new Set();
    this.ghost = null;
    const t = this.t;
    t.addEventListener('input', e => this.input(e));
    t.addEventListener('beforeinput', e => {
      if (/^history/.test(e.inputType)) {
        e.preventDefault();
        this.undo(e.inputType === 'historyRedo' ? 1 : -1);
      }
    });
    t.addEventListener('keydown', e => this.key(e));
    t.addEventListener('blur', () => setTimeout(() => this.close(), 120));
    t.addEventListener('paste', () => (this.pasted = true));
    this.onSel = () => {
      if (document.activeElement === t) this.moved();
    };
    document.addEventListener('selectionchange', this.onSel);
    t.addEventListener('pointerdown', e => this.scrub(e));
    t.addEventListener('pointerup', () => setTimeout(() => this.moved()));
    t.addEventListener('focus', () => {
      box.classList.add('on');
      this.moved();
    });
    t.addEventListener('blur', () => box.classList.remove('on'));
    this.gut.addEventListener('pointerdown', e => {
      const n = e.target.dataset.n;
      if (n) {
        this.goto(+n);
        this.o.mark && this.marks[n] && this.o.mark(+n);
      }
    });
    this.pop.addEventListener('pointerdown', e => {
      e.preventDefault();
      const r = e.target.closest('[data-i]');
      r && this.take(+r.dataset.i);
    });
    this.size();
    this.set(o.value || '');
  }
  size() {
    const p = document.createElement('span');
    p.textContent = '0'.repeat(100);
    p.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    this.ink.appendChild(p);
    this.cw = p.getBoundingClientRect().width / 100 || 9;
    p.remove();
    this.lh = parseFloat(getComputedStyle(this.ink).lineHeight) || 24;
  }
  get v() {
    return this.t.value;
  }
  set(v, lang) {
    if (lang) this.lang = lang;
    this.t.value = v;
    this.past = [{ v, a: 0, b: 0 }];
    this.pi = 0;
    this.pt = 0;
    this.marks = {};
    this.typed.clear();
    this.ghost = null;
    this.draw(true);
    this.close();
  }
  /** Puts text in as if it was typed, so that undo works */
  type(s, a, b) {
    const t = this.t;
    t.focus({ preventScroll: true });
    if (a != null) t.setSelectionRange(a, b == null ? a : b);
    t.setRangeText(s, t.selectionStart, t.selectionEnd, 'end');
    this.input(null);
  }
  /** Remembers this moment for undo. Letters of one word belong together, everything else is a step of its own */
  note(e) {
    const t = this.t,
      now = Date.now(),
      P = this.past,
      v = t.value;
    if (P[this.pi] && P[this.pi].v === v) return;
    const k = e ? e.inputType || 'x' : 'own',
      c = (e && e.data) || '',
      join =
        this.pk === k &&
        now - this.pt < 1200 &&
        ((k === 'insertText' && !(/\s/.test(c) && !/\s/.test(this.pc || ''))) || k.startsWith('deleteContent')) &&
        this.pi > 0 &&
        this.pi === P.length - 1;
    P.length = this.pi + 1;
    const s = { v, a: t.selectionStart, b: t.selectionEnd };
    if (join) P[this.pi] = s;
    else {
      P.push(s);
      this.pi++;
      let n = 0;
      for (const x of P) n += x.v.length;
      while (P.length > 600 || (n > 12e6 && P.length > 20)) {
        n -= P.shift().v.length;
        this.pi--;
      }
    }
    this.pk = k;
    this.pt = now;
    this.pc = c;
  }
  undo(d) {
    const s = this.past[this.pi + (d || -1)];
    if (!s) return false;
    this.ghost = null;
    this.pi += d || -1;
    this.pk = '';
    const t = this.t;
    t.value = s.v;
    t.focus({ preventScroll: true });
    t.setSelectionRange(s.a, s.b);
    this.draw();
    this.close();
    this.ghosted();
    this.see(this.line);
    this.o.change && this.o.change(s.v, null);
    return true;
  }
  get line() {
    return this.v.slice(0, this.t.selectionStart).split('\n').length;
  }
  text(n) {
    return this.v.split('\n')[n - 1] || '';
  }
  at(n, c) {
    const L = this.v.split('\n');
    let i = 0;
    for (let k = 0; k < Math.min(n, L.length) - 1; k++) i += L[k].length + 1;
    return i + Math.min(c || 0, (L[Math.min(n, L.length) - 1] || '').length);
  }
  goto(n, c, end) {
    const a = this.at(n, c || 0);
    this.t.focus({ preventScroll: true });
    this.t.setSelectionRange(a, end != null ? this.at(n, end) : a);
    this.see(n, true);
    this.moved();
  }
  see(n, mid) {
    const s = this.in,
      y = (n - 1) * this.lh;
    if (mid ? y < s.scrollTop + 20 || y > s.scrollTop + s.clientHeight - 80 : true) {
      if (y < s.scrollTop + 8) s.scrollTop = Math.max(0, y - (mid ? s.clientHeight / 3 : 8));
      else if (y + this.lh * 2 > s.scrollTop + s.clientHeight)
        s.scrollTop = mid ? y - s.clientHeight / 3 : y + this.lh * 2.2 - s.clientHeight;
    }
  }
  draw(all) {
    const L = paint(this.lang, this.v),
      k = this.ink.children,
      G = this.gut.children;
    if (all) {
      this.ink.textContent = '';
      this.gut.textContent = '';
      this.L = [];
      this.was = 0;
      this.wore = null;
    }
    for (let i = 0; i < L.length; i++) {
      if (this.L[i] === L[i] && k[i]) continue;
      let d = k[i];
      if (!d) {
        d = document.createElement('div');
        this.ink.appendChild(d);
      }
      d.innerHTML = L[i] || '\u200b';
    }
    while (k.length > L.length) k[k.length - 1].remove();
    this.L = L;
    while (G.length < L.length) {
      const d = document.createElement('b');
      d.dataset.n = G.length + 1;
      d.textContent = G.length + 1;
      this.gut.appendChild(d);
    }
    while (G.length > L.length) G[G.length - 1].remove();
    let w = 0;
    for (const x of this.v.split('\n')) {
      let n = x.length;
      if (/[^\x00-\x7f]/.test(x)) n += (x.match(/[^\x00-\x7f]/g) || []).length;
      if (n > w) w = n;
    }
    this.pad.style.height = Math.max(L.length * this.lh + this.lh * (this.o.mini ? 0.2 : 3), 0) + 'px';
    this.pad.style.minWidth = w * this.cw + 46 + 'px';
    this.dress();
  }
  /** marks: {line: {cls, title}} */
  mark(m) {
    this.marks = m || {};
    this.dress();
  }
  dress() {
    const k = this.ink.children,
      G = this.gut.children;
    const M = this.marks;
    for (const i of new Set([...Object.keys(this.wore || {}), ...Object.keys(M)])) {
      const m = M[i],
        c = m ? m.cls : '',
        a = k[i - 1],
        g = G[i - 1];
      if (a && a.className !== c) a.className = c;
      if (g) {
        const h = g.classList.contains('here');
        g.className = c;
        if (h) g.classList.add('here');
        g.title = (m && m.title) || '';
      }
    }
    this.wore = M;
    this.moved(true);
  }
  input(e) {
    const t = this.t;
    this.note(e);
    if (e) {
      const n = this.line,
        s = this.v.split('\n');
      if (e.inputType === 'insertFromPaste' || this.pasted) this.pasted = false;
      else {
        this.typed.add(s[n - 1]);
        if (n > 1 && /^insertLine/.test(e.inputType || '')) this.typed.add(s[n - 2]);
        if (e.data && this.o.wrote) this.o.wrote(e.data.length);
      }
    }
    this.draw();
    this.ghosted();
    if (e && (e.inputType === 'insertText' || (e.inputType === 'deleteContentBackward' && !this.pop.hidden)))
      this.offer();
    else this.close();
    this.see(this.line);
    this.o.change && this.o.change(this.v, e);
  }
  moved(still) {
    const n = this.line,
      t = this.t;
    this.nowEl.style.transform = `translateY(${(n - 1) * this.lh}px)`;
    if (n !== this.was || !still) {
      const G = this.gut.children;
      if (this.was && G[this.was - 1]) G[this.was - 1].classList.remove('here');
      if (G[n - 1]) G[n - 1].classList.add('here');
    }
    this.block(n);
    this.pair();
    if (n !== this.was || still) {
      this.was = n;
      this.o.line && this.o.line(n, this.text(n));
    }
    if (!this.pop.hidden && !this.typing) this.close();
    this.chipLater();
  }
  /** Mark something, and a small question mark comes: what does this do? */
  chipLater() {
    clearTimeout(this.ct);
    const t = this.t,
      c = this.chip;
    c.hidden = true;
    if (!this.o.ask || t.selectionEnd - t.selectionStart < 2) return;
    this.ct = setTimeout(() => {
      const s = this.v.slice(t.selectionStart, t.selectionEnd);
      if (!s.trim()) return;
      const before = this.v.slice(0, t.selectionEnd),
        n = before.split('\n').length,
        col = before.length - before.lastIndexOf('\n') - 1;
      c.style.left = Math.max(0, Math.min(col * this.cw, this.in.clientWidth + this.in.scrollLeft - 230)) + 'px';
      c.style.top = n * this.lh + 5 + 'px';
      c.hidden = false;
    }, 380);
  }
  /** The bar that shows what belongs together */
  block(n) {
    const L = this.v.split('\n'),
      ind = i => (/\S/.test(L[i] || '') ? /^\s*/.exec(L[i])[0].replace(/\t/g, '    ').length : -1);
    let b = this.bar;
    if (L.length > 4000) {
      b.hidden = true;
      return;
    }
    let i = n - 1,
      w = ind(i);
    if (w < 0) {
      for (let k = i; k >= 0; k--)
        if (ind(k) >= 0) {
          w = ind(k);
          break;
        }
    }
    if (/[:{>]\s*$/.test(L[i] || '') && ind(i + 1) > w) {
      w = ind(i + 1);
      i++;
    }
    if (w <= 0) {
      b.hidden = true;
      return;
    }
    let a = i,
      z = i;
    while (a > 0 && (ind(a - 1) < 0 || ind(a - 1) >= w)) a--;
    while (z < L.length - 1 && (ind(z + 1) < 0 || ind(z + 1) >= w)) z++;
    while (z > a && ind(z) < 0) z--;
    while (a < z && ind(a) < 0) a++;
    if (ind(a) < w) {
      b.hidden = true;
      return;
    }
    b.hidden = false;
    b.style.cssText = `top:${a * this.lh}px;height:${(z - a + 1) * this.lh}px;left:${Math.max(0, w - (w >= 4 ? 2.5 : 1.5)) * this.cw}px`;
  }
  pair() {
    for (const x of this.pad.querySelectorAll('.pair')) x.remove();
    const s = this.v,
      p = this.t.selectionStart;
    if (p !== this.t.selectionEnd) return;
    const O = '([{',
      Z = ')]}';
    let i = O.includes(s[p]) && s[p] ? p : Z.includes(s[p - 1]) && s[p - 1] ? p - 1 : Z.includes(s[p]) && s[p] ? p : -1;
    if (i < 0) return;
    const c = s[i],
      f = O.includes(c),
      a = f ? c : O[Z.indexOf(c)],
      z = f ? Z[O.indexOf(c)] : c;
    let d = 0,
      j = i;
    for (let k = 0; k < 20000 && j >= 0 && j < s.length; k++, j += f ? 1 : -1) {
      if (s[j] === a) d++;
      else if (s[j] === z) d--;
      if (!d) break;
    }
    const ok = !d && j >= 0 && j < s.length;
    for (const x of ok ? [i, j] : [i]) {
      const b = s.slice(0, x),
        n = b.split('\n').length - 1,
        col = x - b.lastIndexOf('\n') - 1,
        e = document.createElement('div');
      e.className = 'pair' + (ok ? '' : ' bad');
      e.style.cssText = `left:${col * this.cw}px;top:${n * this.lh}px;width:${this.cw}px;height:${this.lh}px`;
      this.pad.insertBefore(e, this.ink);
    }
  }
  offer() {
    const p = this.t.selectionStart;
    if (this.ghost || p !== this.t.selectionEnd || /\w/.test(this.v[p] || '')) return this.close();
    const b = this.v.slice(0, p),
      lang = this.zone(b),
      r = offer(lang, b, this.v);
    if (!r || !r.list.length) return this.close();
    this.off = r;
    this.i = 0;
    this.moved_ = false;
    this.typing = true;
    setTimeout(() => (this.typing = false), 30);
    const n = b.split('\n').length - 1,
      c = p - b.lastIndexOf('\n') - 1 - r.n;
    this.pop.innerHTML =
      r.list
        .map(
          (x, i) =>
            `<div data-i="${i}" role="option"${i ? '' : ' class="sel"'}><b>${esc(x.w)}</b><span${x.tint ? ` style="color:${x.tint}"` : ''}>${esc(x.say)}</span></div>`,
        )
        .join('') + '<em>Tab takes it</em>';
    this.pop.hidden = false;
    const R = this.pad.getBoundingClientRect(),
      B = this.box.getBoundingClientRect(),
      h = this.pop.offsetHeight;
    let y = R.top - B.top + (n + 1) * this.lh + 4,
      x = R.left - B.left + c * this.cw - 10;
    if (y + h > B.height - 8 && y - h - this.lh - 8 > 0) y -= h + this.lh + 8;
    this.pop.style.left = Math.max(6, Math.min(x, B.width - this.pop.offsetWidth - 8)) + 'px';
    this.pop.style.top = y + 'px';
  }
  close() {
    this.pop.hidden = true;
    this.off = null;
  }
  pick(d) {
    const k = this.pop.querySelectorAll('[data-i]');
    k[this.i].classList.remove('sel');
    this.i = (this.i + d + k.length) % k.length;
    k[this.i].classList.add('sel');
    this.moved_ = true;
  }
  take(i) {
    const x = this.off.list[i],
      p = this.t.selectionStart,
      ind = /^\s*/.exec(this.text(this.line))[0];
    let s = x.put.replace(/\n/g, '\n' + ind),
      c = s.indexOf('|');
    s = s.replace('|', '');
    const a = p - this.off.n,
      nx = this.v[p] || '';
    if (/\($/.test(s.slice(0, c < 0 ? 0 : c)) && nx === '(') {
      s = s.slice(0, c - 1);
      c = -1;
    }
    this.close();
    this.type(s, a, p);
    if (c >= 0) this.t.setSelectionRange(a + c, a + c);
    this.typed.add(this.text(this.line));
    this.moved();
    this.o.change && this.o.change(this.v, null);
  }
  /** Inside <style> it is CSS, inside <script> JavaScript */
  zone(b) {
    if (this.lang !== 'html') return this.lang;
    const l = b.toLowerCase(),
      in_ = t => {
        const i = l.lastIndexOf('<' + t);
        return i >= 0 && l.indexOf('>', i) >= 0 && l.indexOf('</' + t, i) < 0;
      };
    return in_('script') ? 'js' : in_('style') ? 'css' : 'html';
  }
  key(e) {
    const t = this.t,
      a = t.selectionStart,
      b = t.selectionEnd,
      v = this.v,
      cmd = e.metaKey || (e.ctrlKey && !/Mac/.test(navigator.platform)),
      z = this.zone(v.slice(0, a));
    if (e.isComposing) return;
    if (!this.pop.hidden) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.typing = true;
        this.pick(e.key === 'ArrowDown' ? 1 : -1);
        setTimeout(() => (this.typing = false), 30);
        return;
      }
      if (e.key === 'Tab' || (e.key === 'Enter' && this.moved_)) {
        e.preventDefault();
        this.take(this.i);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.close();
        return;
      }
    }
    if (e.key === 'Escape' && this.ghost) {
      this.ghost = null;
      this.ghosted();
      e.stopPropagation();
      return;
    }
    const ls = v.lastIndexOf('\n', a - 1) + 1,
      le = (i => (i < 0 ? v.length : i))(v.indexOf('\n', b)),
      line = v.slice(ls, (i => (i < 0 ? v.length : i))(v.indexOf('\n', a))),
      step = z === 'py' ? '    ' : '  ';
    if (e.key === 'Tab' && !cmd) {
      e.preventDefault();
      if (this.ghost && !e.shiftKey && this.ghost.left) {
        const w = /^\s*(\w+|\S)/.exec(this.ghost.left);
        if (w) this.type(w[0]);
        return;
      }
      const g = /_{2,}(?!\w)/g;
      if (a === b && !e.shiftKey) {
        g.lastIndex = a;
        let m = g.exec(v) || ((g.lastIndex = 0), g.exec(v));
        if (m && /_{2,}/.test(v) && !/^\s*$/.test(line.slice(0, a - ls))) {
          t.setSelectionRange(m.index, m.index + m[0].length);
          this.moved();
          return;
        }
      }
      if (v.slice(a, b).includes('\n') || e.shiftKey) {
        const s = v.slice(ls, le),
          r = s
            .split('\n')
            .map(x => (e.shiftKey ? x.replace(new RegExp('^ {1,' + step.length + '}|^\\t'), '') : x ? step + x : x))
            .join('\n');
        if (r !== s) {
          this.type(r, ls, le);
          t.setSelectionRange(
            a === b ? Math.max(ls, a + r.split('\n')[0].length - s.split('\n')[0].length) : ls,
            a === b ? Math.max(ls, a + r.split('\n')[0].length - s.split('\n')[0].length) : ls + r.length,
          );
        }
      } else {
        const c = a - ls;
        this.type(' '.repeat(step.length - (c % step.length)));
      }
      return;
    }
    if (e.key === 'Enter' && cmd && this.o.run) {
      e.preventDefault();
      this.o.run();
      return;
    }
    if (e.key === 'Enter' && !cmd && !e.shiftKey) {
      e.preventDefault();
      const ind = /^\s*/.exec(line)[0].slice(0, a - ls),
        before = v.slice(ls, a),
        after = v.slice(b, b + 1);
      let more = '';
      if (z === 'py') {
        if (/:\s*(#.*)?$/.test(before)) more = step;
        const d = /^\s*(return|break|continue|pass)\b/.test(before) && ind.length >= 4;
        this.type('\n' + (d ? ind.slice(4) : ind + more));
      } else if (/[{([]\s*$/.test(before) && /[})\]]/.test(after)) {
        this.type('\n' + ind + step + '\n' + ind);
        const p = t.selectionStart - ind.length - 1;
        t.setSelectionRange(p, p);
        this.moved();
      } else if (this.lang === 'html' && /<(\w+)(?:\s[^<>]*)?>$/.test(before) && /^<\/\w/.test(v.slice(b, b + 3))) {
        this.type('\n' + ind + step + '\n' + ind);
        const p = t.selectionStart - ind.length - 1;
        t.setSelectionRange(p, p);
        this.moved();
      } else
        this.type(
          '\n' +
            ind +
            (/[{([]\s*$/.test(before) ||
            (this.lang === 'html' &&
              /<(style|script|ul|ol|div|body|head|main|section|header|footer|table|tr)\b[^>]*>$/i.test(before))
              ? step
              : ''),
        );
      this.typed.add(before);
      return;
    }
    if (cmd && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      this.undo(e.shiftKey ? 1 : -1);
      return;
    }
    if (cmd && e.key === '/') {
      e.preventDefault();
      const s = v.slice(ls, le),
        L = s.split('\n'),
        [o, c] = z === 'py' ? ['# ', ''] : z === 'js' ? ['// ', ''] : z === 'css' ? ['/* ', ' */'] : ['<!-- ', ' -->'],
        on = L.filter(x => x.trim()).every(x => x.trim().startsWith(o.trim()));
      this.type(
        L.map(x =>
          !x.trim()
            ? x
            : on
              ? x
                  .replace(o, '')
                  .replace(o.trim(), '')
                  .replace(new RegExp((c || '$^').replace(/[*/]/g, '\\$&') + '$'), '')
              : /^\s*/.exec(x)[0] + o + x.trim() + c,
        ).join('\n'),
        ls,
        le,
      );
      return;
    }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !cmd) {
      const s = v.slice(ls, le);
      if (e.key === 'ArrowUp' && ls > 0) {
        e.preventDefault();
        const p = v.lastIndexOf('\n', ls - 2) + 1;
        this.type(s + '\n' + v.slice(p, ls - 1), p, le);
        t.setSelectionRange(p + a - ls, p + b - ls);
      } else if (e.key === 'ArrowDown' && le < v.length) {
        e.preventDefault();
        const n = (i => (i < 0 ? v.length : i))(v.indexOf('\n', le + 1)),
          x = v.slice(le + 1, n);
        this.type(x + '\n' + s, ls, n);
        t.setSelectionRange(ls + x.length + 1 + a - ls, ls + x.length + 1 + b - ls);
      }
      this.moved();
      return;
    }
    if (cmd && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      this.type('\n' + v.slice(ls, le), le);
      return;
    }
    if (e.key === 'Backspace' && a === b && !cmd && !e.altKey) {
      const p = v[a - 1],
        n = v[a],
        left = v.slice(ls, a);
      if (p && n && ['()', '[]', '{}', '""', "''", '``'].includes(p + n) && !this.ghost) {
        e.preventDefault();
        this.type('', a - 1, a + 1);
        return;
      }
      if (/^ +$/.test(left) && left.length >= step.length) {
        e.preventDefault();
        const k = ((left.length - 1) % step.length) + 1;
        this.type('', a - k, a);
        return;
      }
    }
    if (
      (e.key.length === 1 && !cmd && !e.ctrlKey && !e.altKey) ||
      (e.key.length === 1 && !cmd && '[]{}|~@#'.includes(e.key))
    ) {
      const P = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' },
        c = e.key,
        n = v[a] || '';
      if (this.ghost) return;
      if (
        a === b &&
        n === c &&
        ')]}"\'`>'.includes(c) &&
        (c !== '>' || (z === 'html' && /<\/?\w[^<>]*$/.test(v.slice(ls, a))))
      ) {
        e.preventDefault();
        t.setSelectionRange(a + 1, a + 1);
        this.moved();
        return;
      }
      if (P[c] && a !== b) {
        e.preventDefault();
        const s = v.slice(a, b);
        this.type(c + s + P[c]);
        t.setSelectionRange(a + 1, b + 1);
        return;
      }
      if (
        P[c] &&
        !/\w/.test(n) &&
        !(z === 'html' && "('`".includes(c) && !/<[^>]*$/.test(v.slice(0, a))) &&
        !(
          '"\'`'.includes(c) &&
          ((/\w/.test(v[a - 1] || '') && !(z === 'py' && /(^|\W)[frb]$/i.test(v.slice(ls, a)))) ||
            (v.slice(ls, a).split(c).length - 1) % 2)
        )
      ) {
        e.preventDefault();
        this.type(c + P[c]);
        t.setSelectionRange(a + 1, a + 1);
        this.typed.add(this.text(this.line));
        this.o.wrote && this.o.wrote(1);
        this.moved();
        this.o.change && this.o.change(this.v, null);
        return;
      }
      if (c === '>' && z === 'html') {
        const m = /<([a-zA-Z][\w-]*)(?:\s(?:"[^"]*"|'[^']*'|[^'">])*)?$/.exec(v.slice(0, a));
        if (
          m &&
          !NOCLOSE.has(m[1].toLowerCase()) &&
          !v
            .slice(a)
            .trimStart()
            .toLowerCase()
            .startsWith('</' + m[1].toLowerCase())
        ) {
          e.preventDefault();
          this.type('></' + m[1] + '>');
          t.setSelectionRange(a + 1, a + 1);
          this.moved();
          return;
        }
      }
    }
    if (this.o.key) this.o.key(e);
  }
  /** Pale letters to type over. text is what should come here */
  shade(text) {
    const a = this.t.selectionStart;
    this.ghost = { at: a, text };
    this.t.focus();
    this.ghosted();
  }
  ghosted() {
    for (const x of this.pad.querySelectorAll('.ghost')) x.remove();
    const g = this.ghost;
    if (!g) return;
    const p = this.t.selectionStart,
      done = this.v.slice(g.at, p);
    let i = 0;
    while (i < done.length && done[i] === g.text[i]) i++;
    if (p < g.at || done.length > g.text.length + 4) {
      this.ghost = null;
      return;
    }
    if (i === g.text.length) {
      this.ghost = null;
      this.o.shaded && this.o.shaded();
      return;
    }
    const wrong = done.length > i;
    g.left = wrong ? '' : g.text.slice(i);
    const b = this.v.slice(0, g.at + i),
      n = b.split('\n').length - 1,
      c = b.length - b.lastIndexOf('\n') - 1,
      L = g.text.slice(i).split('\n'),
      e = document.createElement('div');
    e.className = 'ghost' + (wrong ? ' wrong' : '');
    e.style.cssText = `left:${c * this.cw}px;top:${n * this.lh}px`;
    e.textContent = wrong ? '' : L[0] || '↵';
    this.pad.appendChild(e);
    if (L[1] != null && !wrong && !(this.v.split('\n')[n + 1] || '').trim()) {
      const f = document.createElement('div');
      f.className = 'ghost next';
      f.style.cssText = `left:0;top:${(n + 1) * this.lh}px`;
      f.textContent = L[1];
      this.pad.appendChild(f);
    }
    if (wrong) {
      const f = document.createElement('div');
      f.className = 'ghost bad';
      f.style.cssText = `left:${c * this.cw}px;top:${n * this.lh}px;width:${Math.max(1, done.length - i) * this.cw}px;height:${this.lh}px`;
      this.pad.appendChild(f);
    }
  }
  /** Hold option and drag on a number: it changes while you watch */
  scrub(e) {
    if (!e.altKey || e.button) return;
    const R = this.pad.getBoundingClientRect(),
      n = Math.floor((e.clientY - R.top) / this.lh),
      c = (e.clientX - R.left) / this.cw,
      s = this.v.split('\n')[n] || '';
    let m;
    for (const x of s.matchAll(/-?\d*\.?\d+/g)) if (c >= x.index - 0.4 && c <= x.index + x[0].length + 0.4) m = x;
    const k = [...s.matchAll(/#[\da-f]{6}\b|#[\da-f]{3}\b/gi)].find(x => c >= x.index && c <= x.index + x[0].length);
    if (k) {
      e.preventDefault();
      const i = document.createElement('input');
      i.type = 'color';
      i.value = k[0].length === 4 ? '#' + [...k[0].slice(1)].map(x => x + x).join('') : k[0];
      i.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;opacity:0;width:1px;height:1px`;
      document.body.appendChild(i);
      let len = k[0].length;
      const at = this.at(n + 1, k.index);
      i.oninput = () => {
        this.type(i.value, at, at + len);
        len = 7;
      };
      i.onchange = () => i.remove();
      i.click();
      return;
    }
    if (!m) return;
    e.preventDefault();
    const at = this.at(n + 1, m.index),
      d = (m[0].split('.')[1] || '').length,
      v0 = +m[0],
      st = d ? Math.pow(10, -d) : Math.abs(v0) >= 200 ? 5 : 1;
    let len = m[0].length,
      x0 = e.clientX,
      last = v0;
    document.body.classList.add('scrub');
    const mv = q => {
        let v = v0 + Math.round((q.clientX - x0) / 5) * st;
        if (v0 >= 0) v = Math.max(0, v);
        const w = v.toFixed(d);
        if (+w !== last) {
          last = +w;
          this.type(w, at, at + len);
          len = w.length;
          this.t.setSelectionRange(at, at + len);
        }
      },
      up = () => {
        removeEventListener('pointermove', mv);
        removeEventListener('pointerup', up);
        document.body.classList.remove('scrub');
      };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
  }
  gone() {
    document.removeEventListener('selectionchange', this.onSel);
  }
}
