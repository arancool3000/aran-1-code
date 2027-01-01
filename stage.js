// The right side: the live page, the console, and slow motion.
// The page lives in a closed frame: it cannot reach the files, the key or the app, only send little messages.
const BRIDGE = `(()=>{const P=parent,send=(k,d)=>P.postMessage({aran:1,id:__ID__,k,...d},'*'),show=(x,d=0)=>{if(typeof x==='string')return d?JSON.stringify(x):x;if(x instanceof Element)return '<'+x.tagName.toLowerCase()+(x.id?' id="'+x.id+'"':'')+'>';if(typeof x==='function')return 'function '+(x.name||'');if(Array.isArray(x)&&d<3)return '['+x.slice(0,60).map(y=>show(y,d+1)).join(', ')+(x.length>60?', ...':'')+']';if(x&&typeof x==='object'&&!(x instanceof Error)&&d<3){try{return '{'+Object.entries(x).slice(0,40).map(([k,v])=>k+': '+show(v,d+1)).join(', ')+'}'}catch(e){}}return String(x)};
let n=0;for(const k of['log','info','warn','error','debug']){const o=console[k];console[k]=(...a)=>{if(n++<800)send('log',{level:k,text:a.map(x=>show(x)).join(' ')});o.apply(console,a)}}
addEventListener('error',e=>{if(e.target!==window&&e.target&&e.target.tagName){send('miss',{tag:e.target.tagName.toLowerCase(),src:e.target.getAttribute('src')||e.target.getAttribute('href')||''});return}send('err',{text:(e.error?e.error.name+': '+e.error.message:e.message)||'Error',line:e.lineno||0})},true);
addEventListener('unhandledrejection',e=>send('err',{text:e.reason&&e.reason.message?e.reason.name+': '+e.reason.message:String(e.reason),line:0}));
let t=0;window.__loop=()=>{const x=performance.now();if(!t){t=x;setTimeout(()=>t=0,0)}if(x-t>1500){t=0;throw new Error('This loop never ends')}return true};
try{localStorage.length}catch(x){const M={},S={getItem:k=>k in M?M[k]:null,setItem:(k,v)=>{M[k]=String(v)},removeItem:k=>{delete M[k]},clear:()=>{for(const k in M)delete M[k]},key:i=>Object.keys(M)[i]||null,get length(){return Object.keys(M).length}};for(const k of['localStorage','sessionStorage'])try{Object.defineProperty(window,k,{value:S})}catch(e){}}
let box;const ring=(e,s)=>{if(!box){box=document.createElement('div');box.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;border-radius:6px;transition:all .12s;box-shadow:0 0 0 2px #fff,0 0 0 5px __TINT__;opacity:0';document.documentElement.appendChild(box)}if(!e){box.style.opacity=0;return}const r=e.getBoundingClientRect();if(r.width>innerWidth*.98&&r.height>innerHeight*.9){box.style.opacity=0;return}Object.assign(box.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+6+'px',height:r.height+6+'px',opacity:s?1:.85})};let wand=false,off;
addEventListener('message',e=>{if(e.source!==P)return;const d=e.data||{};if(d.do==='css')document.querySelectorAll('style').forEach((s,i)=>{if(d.css[i]!=null&&s.textContent!==d.css[i])s.textContent=d.css[i]});if(d.do==='ring'){clearTimeout(off);const x=d.line&&document.querySelector('[data-l="'+d.line+'"]');ring(x&&x!==document.body&&x!==document.documentElement?x:null);off=setTimeout(()=>ring(null),1600)}if(d.do==='wand'){wand=d.on;document.documentElement.style.cursor=wand?'crosshair':'';if(!wand)ring(null)}if(d.do==='click'){const x=document.querySelector(d.at);if(x)x.click();send('did',{})}if(d.do==='styles'){const P_=d.props,L=[...document.body.querySelectorAll('*')].filter(e=>!/^(STYLE|SCRIPT)$/.test(e.tagName)),f=e=>{const c=getComputedStyle(e);return P_.map(p=>c.getPropertyValue(p)).join('|')};send('styles',{text:JSON.stringify([f(document.body),...L.map(f)])})}if(d.do==='look'){const x=document.querySelector(d.at);send('look',{text:x?(d.css?x.style[d.css]:x.textContent):null})}});
addEventListener('mousemove',e=>{if(wand)ring(e.target.closest('[data-l]'),1)});addEventListener('click',e=>{if(wand){e.preventDefault();e.stopPropagation();const x=e.target.closest('[data-l]');if(x)send('pick',{line:+x.dataset.l});return}const a=e.target.closest&&e.target.closest('a[href]');if(a){const h=a.getAttribute('href');if(h[0]==='#')return;e.preventDefault();send('go',{href:h})}},true);
addEventListener('load',()=>send('ready',{h:document.documentElement.scrollHeight}));addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&'ros'.includes(e.key)){e.preventDefault();send('key',{key:e.key})}})})()`;
/** Loops get a watchman, so that an endless one does not freeze everything. Nothing moves to another line */
function guard(js) {
  let o = '',
    i = 0;
  const re =
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|\b(while|for)\s*\(/g;
  let m;
  while ((m = re.exec(js))) {
    if (!m[1]) continue;
    let d = 1,
      j = re.lastIndex,
      semi = [];
    while (j < js.length && d) {
      const c = js[j];
      if (c === '"' || c === "'" || c === '`') {
        const q = c;
        j++;
        while (j < js.length && js[j] !== q) {
          if (js[j] === '\\') j++;
          j++;
        }
      } else if ('([{'.includes(c)) d++;
      else if (')]}'.includes(c)) d--;
      else if (c === ';' && d === 1) semi.push(j);
      j++;
    }
    if (d) break;
    const a = re.lastIndex,
      z = j - 1;
    if (m[1] === 'while') {
      o += js.slice(i, a) + '__loop()&&(' + js.slice(a, z) + ')';
      i = z;
    } else if (semi.length === 2) {
      const c = js.slice(semi[0] + 1, semi[1]).trim();
      o += js.slice(i, semi[0] + 1) + '__loop()&&(' + (c ? js.slice(semi[0] + 1, semi[1]) : 'true') + ')';
      i = semi[1];
    }
  }
  return o + js.slice(i);
}
/** Which files does this page want? */
const wants = h =>
  [...h.matchAll(/<(?:link|img|script|source|audio|video|input)\b[^>]*?\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)]
    .map(m => m[1])
    .concat([...h.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map(m => m[1]))
    .filter((x, i, a) => !/^(https?:|data:|\/\/|#|mailto:)/i.test(x) && a.indexOf(x) === i);
/** The page in one piece. map(line) says which file and line a line of it came from. css: the styles, in order */
function assemble(name, html, parts, open, id, tint) {
  const css = [],
    js = [],
    map = [];
  parts = parts || {};
  open = open || {};
  const src = n => {
    const p = parts[n];
    if (!p) return null;
    return p.file && open[p.file] != null ? open[p.file] : p.text != null ? p.text : null;
  };
  let s = html,
    n = 0;
  const head =
    '<script>' +
    BRIDGE.replace(/\n/g, ' ')
      .replace('__ID__', JSON.stringify(id || 0))
      .replace('__TINT__', tint || '#ffd447') +
    '</scr' +
    'ipt>';
  // each opening tag remembers its line; scripts, styles and comments are left alone
  const re =
    /<!--[\s\S]*?(?:-->|$)|<(script|style)\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)(<\/\1\s*>|$)|<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
  let o = '',
    i = 0,
    m,
    lines = 1;
  const seg = [];
  const nl = t => t.split('\n').length - 1;
  let out = 1;
  const add = (t, file, line) => {
    seg.push([out, out + nl(t), file, line]);
    o += t;
    out += nl(t);
  };
  while ((m = re.exec(s))) {
    add(s.slice(i, m.index), name, lines);
    lines += nl(s.slice(i, m.index));
    const at = lines;
    lines += nl(m[0]);
    i = re.lastIndex;
    if (m[1]) {
      const t = m[1].toLowerCase(),
        q = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(m[2]);
      if (t === 'script' && q) {
        const c = src(q[1]);
        if (c != null) {
          js.push([c, 1, parts[q[1]].file]);
          add('<script' + m[2].replace(q[0], '') + '>', name, at);
          add(guard(c).replace(/<\/script/gi, '<\\/script'), parts[q[1]].file, 1);
          add('</scr' + 'ipt>', name, at);
        } else add(m[0], name, at);
        continue;
      }
      if (t === 'style') css.push([m[3], at + nl(m[2]), name]);
      else js.push([m[3], at + nl(m[2]), name]);
      add(t === 'script' ? '<script' + m[2] + '>' + guard(m[3]) + m[4] : m[0], name, at);
      continue;
    }
    if (m[5]) {
      const t = m[5].toLowerCase();
      let a = m[6];
      if (t === 'link') {
        const q = /\bhref\s*=\s*["']([^"']+)["']/i.exec(a),
          c = q && src(q[1]);
        if (c != null) {
          css.push([c, 1, parts[q[1]].file]);
          add('<style>', name, at);
          add(c, parts[q[1]].file, 1);
          add('</style>', name, at);
          continue;
        }
      }
      a = a.replace(/\b(src|poster)(\s*=\s*)(["'])([^"']+)\3/i, (x, k, e, z, v) =>
        parts[v] && parts[v].data ? k + e + z + parts[v].data + z : x,
      );
      const sl = /\/\s*$/.exec(a);
      add('<' + m[5] + (sl ? a.slice(0, sl.index) : a) + ` data-l="${at}"` + (sl ? '/' : '') + '>', name, at);
      continue;
    }
    add(m[0], name, at);
  }
  add(s.slice(i), name, lines);
  for (const k in parts)
    if (parts[k].data)
      o = o
        .split(`url(${k})`)
        .join(`url(${parts[k].data})`)
        .split(`url("${k}")`)
        .join(`url("${parts[k].data}")`)
        .split(`url('${k}')`)
        .join(`url('${parts[k].data}')`);
  const dt = /^\s*<!doctype[^>]*>/i.exec(o);
  o = dt ? dt[0] + head + o.slice(dt[0].length) : '<!doctype html>' + head + o;
  return {
    page: o,
    css,
    js,
    map: l => {
      for (let k = seg.length - 1; k >= 0; k--) {
        const [a, b, f, at] = seg[k];
        if (l >= a && l <= b) return { file: f, line: at + l - a };
      }
      return { file: name, line: l };
    },
  };
}
const SANDBOX = 'allow-scripts allow-same-origin allow-modals allow-forms allow-pointer-lock';
/** Gives the frame its page, at an address of its own */
const fill = (f, page) =>
  api('/view', { page })
    .then(r => {
      f.src = r.url;
    })
    .catch(() => {});
let FRAME = 0;
class Page {
  constructor(box, on) {
    this.box = box;
    this.on = on;
    this.a = null;
    addEventListener('message', e => {
      const d = e.data;
      if (!d || d.aran !== 1) return;
      const f = [this.a, this.b].find(f => f && f.contentWindow === e.source);
      if (!f || d.id !== f.no) return;
      if (d.k === 'ready' && f === this.b) this.swap();
      this.on(d.k, d, f === this.b ? this.next : this.cur);
    });
  }
  swap() {
    clearTimeout(this.w);
    const o = this.a;
    this.a = this.b;
    this.b = null;
    this.cur = this.next;
    this.a.classList.add('up');
    if (o) setTimeout(() => o.remove(), 60);
    if (this.wand) this.say({ do: 'wand', on: true });
  }
  say(d) {
    this.a && this.a.contentWindow && this.a.contentWindow.postMessage(d, '*');
  }
  /** Only the look changed? Then the page stays as it is and only gets its new clothes */
  show(name, html, parts, open, tint, force) {
    const bones =
      html.replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2') +
      '\0' +
      Object.keys(parts || {})
        .filter(k => !/\.css$/i.test(k))
        .map(
          k =>
            k +
            (open && parts[k].file && open[parts[k].file] != null
              ? open[parts[k].file]
              : parts[k].text || parts[k].data),
        )
        .join('\0') +
      name;
    const id = ++FRAME,
      r = assemble(name, html, parts, open, id, tint);
    if (!force && this.cur && this.a && !this.b && bones === this.bones && r.css.length === this.cur.css.length) {
      this.cur.css = r.css;
      this.cur.map = r.map;
      this.cur.js = r.js;
      this.say({ do: 'css', css: r.css.map(x => x[0]) });
      return false;
    }
    this.bones = bones;
    if (this.b) this.b.remove();
    clearTimeout(this.w);
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', SANDBOX);
    f.title = 'Your page';
    f.no = id;
    fill(f, r.page);
    this.b = f;
    this.next = r;
    this.box.appendChild(f);
    this.on('fresh', {});
    this.w = setTimeout(() => {
      if (this.b === f) this.swap();
    }, 1500);
    return true;
  }
  empty() {
    for (const f of [this.a, this.b]) f && f.remove();
    this.a = this.b = this.cur = this.next = null;
    this.bones = null;
  }
}
const SEEN_IN = (
  'color background-color background-image font-size font-weight font-family font-style text-align text-decoration-line padding-top padding-right padding-bottom padding-left ' +
  'margin-top margin-right margin-bottom margin-left border-top-width border-right-width border-top-style border-right-style border-top-color border-right-color border-top-left-radius border-top-right-radius border-bottom-left-radius ' +
  'width height display flex-direction justify-content align-items row-gap column-gap grid-template-columns position top left opacity transform transition-duration box-shadow letter-spacing line-height overflow-x cursor'
).split(' ');
/** How everything on a small page really looks, as the browser worked it out */
function looks(html, css) {
  return new Promise(done => {
    const id = 's' + ++FRAME,
      f = document.createElement('iframe'),
      end = v => {
        removeEventListener('message', h);
        f.remove();
        done(v);
      },
      h = e => {
        const m = e.data;
        if (!m || m.aran !== 1 || m.id !== id || e.source !== f.contentWindow) return;
        if (m.k === 'ready') f.contentWindow.postMessage({ do: 'styles', props: SEEN_IN }, '*');
        if (m.k === 'styles') end(m.text);
      };
    f.setAttribute('sandbox', SANDBOX);
    f.style.cssText = 'position:fixed;left:0;top:0;width:600px;height:400px;opacity:0;pointer-events:none;z-index:-1';
    addEventListener('message', h);
    fill(f, assemble('x.html', `<style>${css}</style>${html || ''}`, {}, {}, id).page);
    document.body.appendChild(f);
    setTimeout(() => end(null), 3000);
  });
}
/** Another way to write it, but the same result? Then it is right. start: the code before, which must look different */
async function sameLook(html, css, solution, start) {
  const [a, b, c] = await Promise.all([looks(html, css), looks(html, solution), looks(html, start || '')]);
  return !!a && a === b && b !== c;
}
/** The same for HTML: the same tags with the same words in them, however it is written */
function sameTree(a, b) {
  const walk = n =>
    [...n.childNodes]
      .map(x =>
        x.nodeType === 3
          ? x.textContent.replace(/\s+/g, ' ').trim()
          : x.nodeType === 1
            ? `<${x.tagName}${[...x.attributes]
                .map(y => ` ${y.name}=${y.value.trim()}`)
                .sort()
                .join('')}>${walk(x)}</>`
            : '',
      )
      .filter(Boolean)
      .join('');
  const t = h => walk(new DOMParser().parseFromString(h, 'text/html').body);
  return t(a) === t(b);
}
/** An exercise in JavaScript, in its own closed frame. Gives {out, d} */
function tryJs(d, code) {
  return new Promise(done => {
    const id = 'x' + ++FRAME,
      f = document.createElement('iframe'),
      out = [];
    f.setAttribute('sandbox', SANDBOX);
    f.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:300px;opacity:0;pointer-events:none;z-index:-1';
    let looked = null,
      over = false;
    const end = () => {
      if (over) return;
      over = true;
      removeEventListener('message', h);
      f.remove();
      done({ out: out.join('\n'), d: looked, err });
    };
    let err = '';
    const say = x => f.contentWindow && f.contentWindow.postMessage(x, '*');
    const h = e => {
      const m = e.data;
      if (!m || m.aran !== 1 || m.id !== id || e.source !== f.contentWindow) return;
      if (m.k === 'log') out.push(m.text);
      if (m.k === 'err') {
        err = m.text;
      }
      if (m.k === 'ready') {
        if (d.before) out.length = 0;
        if (d.click) say({ do: 'click', at: d.click });
        if (d.after) say({ do: 'look', at: d.after, css: d.css });
        if (!d.click && !d.after) {
          const t0 = Date.now(),
            look = () => {
              if (out.length || err || Date.now() - t0 > 1600 || !/setTimeout|setInterval/.test(code)) end();
              else setTimeout(look, 60);
            };
          setTimeout(look, d.wait || 30);
        }
      }
      if (m.k === 'did') setTimeout(end, 40);
      if (m.k === 'look') {
        looked = m.text;
        end();
      }
    };
    addEventListener('message', h);
    fill(f, assemble('x.html', (d.html || '') + '<script>' + code + '</scr' + 'ipt>', {}, {}, id).page);
    document.body.appendChild(f);
    setTimeout(end, 4000);
  });
}

class Console {
  constructor(box, o) {
    this.o = o;
    box.innerHTML = '<div class="con"><div class="con-out" aria-live="off"></div></div>';
    this.box = box.firstChild;
    this.out = this.box.firstChild;
    this.size = 0;
    this.box.addEventListener('mouseup', () => {
      if (!String(getSelection())) this.focus();
    });
  }
  clear() {
    this.out.textContent = '';
    this.size = 0;
    this.form = null;
  }
  add(t, cls) {
    if (!t) return;
    const low = this.box.scrollHeight - this.box.scrollTop - this.box.clientHeight < 60;
    t = t.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
    const l =
      this.out.lastElementChild === this.form && this.form
        ? this.form.previousElementSibling
        : this.out.lastElementChild;
    if (l && l.className === (cls || 'say') && l.tagName === 'SPAN' && l.textContent.length < 20000)
      l.appendChild(document.createTextNode(t));
    else {
      const s = document.createElement('span');
      s.className = cls || 'say';
      s.textContent = t;
      this.out.insertBefore(s, this.form || null);
    }
    this.size += t.length;
    while (this.size > 200000 && this.out.firstChild && this.out.childNodes.length > 1) {
      this.size -= this.out.firstChild.textContent.length;
      this.out.firstChild.remove();
    }
    if (low) this.box.scrollTop = 1e9;
  }
  line(t, cls) {
    const d = document.createElement('div');
    d.className = 'line ' + (cls || '');
    d.textContent = t;
    this.out.insertBefore(d, this.form || null);
    this.size += t.length;
    this.box.scrollTop = 1e9;
    return d;
  }
  ask() {
    if (this.form) return;
    const f = document.createElement('form');
    f.innerHTML = '<input aria-label="Type here" autocomplete="off" autocapitalize="off" spellcheck="false">';
    f.onsubmit = e => {
      e.preventDefault();
      const i = f.firstChild,
        v = i.value;
      i.value = '';
      this.add(v + '\n', 'you');
      this.o.tell(v);
    };
    this.form = f;
    this.out.appendChild(f);
    f.firstChild.addEventListener('keydown', e => {
      if (e.key === 'c' && e.ctrlKey) this.o.stop();
    });
  }
  quiet() {
    if (this.form) {
      this.form.remove();
      this.form = null;
    }
  }
  focus() {
    this.form && this.form.firstChild.focus();
  }
}

/** Slow motion: the program as a film you can drag through */
class Film {
  constructor(box, o) {
    this.box = box;
    this.o = o;
  }
  start(f, code) {
    this.f = f;
    this.code = code.split('\n');
    this.i = 0;
    const S = f.steps;
    let g = {},
      all = [];
    for (const s of S) {
      g = Object.assign({}, g, s.g);
      for (const x of s.x || []) delete g[x];
      all.push(g);
    }
    all.push(f.end || g);
    this.g = all;
    this.box.innerHTML = `<div class="film"><div class="film-say" aria-live="polite"></div><div class="film-vars"></div><div class="film-out"></div><div class="film-bar"><button class="key ghosty" data-d="-1" title="One step back (←)">◀</button><button class="key" data-play>▶</button><button class="key ghosty" data-d="1" title="One step on (→)">▶▏</button><input type="range" min="0" max="${Math.max(0, S.length)}" value="0" aria-label="Time"><span class="film-n"></span></div></div>`;
    const q = s => this.box.querySelector(s);
    this.say = q('.film-say');
    this.vars = q('.film-vars');
    this.outEl = q('.film-out');
    this.r = q('input');
    this.n = q('.film-n');
    this.p = q('[data-play]');
    this.r.oninput = () => {
      this.stop();
      this.go(+this.r.value);
    };
    this.box.querySelectorAll('[data-d]').forEach(
      b =>
        (b.onclick = () => {
          this.stop();
          this.go(this.i + +b.dataset.d);
        }),
    );
    this.p.onclick = () => (this.t ? this.stop() : this.play());
    this.go(0);
  }
  play() {
    if (this.i >= this.f.steps.length) this.go(0);
    this.p.textContent = '❚❚';
    const slow = Math.max(110, Math.min(750, 24000 / Math.max(1, this.f.steps.length)));
    this.t = setInterval(() => {
      if (this.i >= this.f.steps.length) return this.stop();
      this.go(this.i + 1);
    }, slow);
  }
  stop() {
    clearInterval(this.t);
    this.t = null;
    if (this.p) this.p.textContent = '▶';
  }
  val(v) {
    if (v.k === 'list' || v.k === 'tuple')
      return `<div class="cells">${v.v.map((x, i) => `<span><em>${i}</em>${this.val(x)}</span>`).join('') || '<u>empty</u>'}${v.n > v.v.length ? '<u>...</u>' : ''}</div>`;
    if (v.k === 'dict')
      return `<div class="pairs">${v.v.map(([k, x]) => `<span><em>${esc(k)}</em>${this.val(x)}</span>`).join('') || '<u>empty</u>'}</div>`;
    if (v.k === 'thing')
      return `<div class="pairs thing"><small>${esc(v.c)}</small>${v.v.map(([k, x]) => `<span><em>${esc(k)}</em>${this.val(x)}</span>`).join('')}</div>`;
    if (Array.isArray(v.v)) return '[...]';
    return `<code class="${v.k}">${esc(String(v.v))}</code>`;
  }
  go(i) {
    const S = this.f.steps;
    this.i = i = Math.max(0, Math.min(S.length, i));
    this.r.value = i;
    const s = S[i],
      end = i >= S.length,
      g = this.g[Math.max(0, i - 0)] || {},
      b = this.g[i - 1] || {},
      P = S[i - 1];
    this.n.textContent = `${i} / ${S.length}`;
    const row = (k, v, o, cls) =>
      `<div class="var ${cls || ''} ${o !== undefined && JSON.stringify(o) !== JSON.stringify(v) ? 'new' : o === undefined && i ? 'new' : ''}"><b>${esc(k)}</b>${this.val(v)}</div>`;
    let h = '';
    if (s && s.v && s.f)
      h += `<div class="inside"><h4>inside ${esc(s.f)}</h4>${
        Object.entries(s.v)
          .map(([k, v]) => row(k, v, P && P.f === s.f && P.d === s.d && P.v ? P.v[k] : undefined))
          .join('') || '<u>no names yet</u>'
      }</div>`;
    h += Object.entries(g)
      .map(([k, v]) => row(k, v, b[k]))
      .join('');
    this.vars.innerHTML = h || '<u class="none">No names yet. Take a step.</u>';
    const o = this.f.out.slice(0, s ? s.o : undefined),
      was = P ? P.o : 0;
    this.outEl.innerHTML = esc(o.slice(0, was)) + (o.length > was ? `<mark>${esc(o.slice(was))}</mark>` : '');
    this.outEl.scrollTop = 1e9;
    const l = s ? this.code[s.l - 1] || '' : '';
    if (end)
      this.say.innerHTML =
        this.f.err === 'wait'
          ? 'Here it waits for an answer. Run it once and answer, then I can show the rest.'
          : this.f.err
            ? `<b class="oops">Here it crashed.</b> ${esc(this.f.err.t)}`
            : this.f.full
              ? 'This program is very long. I stopped filming here.'
              : '<b>The end.</b> This is what is left.';
    else
      this.say.innerHTML =
        s.e === 'return'
          ? `<b>${esc(s.f)}</b> hands back ${s.r && s.r.v !== 'None' ? this.val(s.r) : 'nothing'}`
          : `<b>Next:</b> line ${s.l}, ${esc(this.o.say(l) || l.trim())}`;
    this.o.line(end ? (this.f.err && this.f.err.l) || 0 : s.l, end);
  }
}
if (typeof module !== 'undefined') module.exports = { guard, assemble, wants };
