// A robot that uses the app like a person: real keys, clicks, waiting. Runs inside the page (only when the engine was started for tests).
const Z = ms => new Promise(r => setTimeout(r, ms)),
  OUT = [];
const ok = (n, c, x) => {
  OUT.push(
    (c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300)),
  );
  return c;
};
const until = async (f, ms) => {
  const t = Date.now();
  while (Date.now() - t < (ms || 4000)) {
    try {
      const r = f();
      if (r) return r;
    } catch (e) {}
    await Z(40);
  }
  return false;
};
function press(t, k, o) {
  const e = new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, o || {}));
  const go = t.dispatchEvent(e);
  if (go && !(o && (o.metaKey || o.altKey))) {
    if (k.length === 1) document.execCommand('insertText', false, k);
    else if (k === 'Enter' && t.tagName === 'TEXTAREA') document.execCommand('insertText', false, '\n');
    else if (k === 'Backspace') document.execCommand('delete');
  }
}
async function keys(s, e) {
  e = e || ed;
  const t = e.t || e;
  t.focus();
  for (const c of s) {
    press(t, c === '\n' ? 'Enter' : c === '\t' ? 'Tab' : c);
    if (Math.random() < 0.04) await Z(0);
  }
}
const has_ = t => $('#cards').textContent.includes(t),
  clickText = (t, r) => {
    const b = $$('button', r || document).find(b => b.textContent.trim().startsWith(t) && b.offsetParent);
    if (b) b.click();
    return !!b;
  },
  toast_ = () => $('#toast').textContent,
  put_ = s => {
    ed.type(s, 0, ed.v.length);
  };
const inPage = f =>
  new Promise(r => {
    const id = page.a.no,
      h = e => {
        if (e.data && e.data.aran === 1 && e.data.id === id && (e.data.k === 'look' || e.data.k === 'did')) {
          removeEventListener('message', h);
          r(e.data.text);
        }
      };
    addEventListener('message', h);
    page.say(f);
    setTimeout(() => r('(nothing)'), 1500);
  });
const fresh = async n => {
  try {
    await api('/trash', { name: n });
  } catch (e) {}
  await api('/write', { name: n, text: '', fresh: true });
  delete open[n];
  delete stamps[n];
  await list();
  await openFile(n);
};
const TESTS = {
  async website() {
    S.quests = {};
    M = mind();
    for (const f of files) if (/^my-page/.test(f.name)) await api('/trash', { name: f.name });
    await list();
    await startQuest('page');
    await until(() => cur === 'my-page.html');
    ok('the project opens with its first step', has_('big title'));
    await keys('<h1>Hi');
    ok('closing tag comes by itself', ed.v === '<h1>Hi</h1>', ed.v);
    ok('the page follows', await until(() => page.cur && page.cur.page.includes('Hi</h1>')));
    ok('step 1 notices', await until(() => has_('under the title'), 3000));
    press(ed.t, 'ArrowRight');
    ed.t.setSelectionRange(ed.v.length, ed.v.length);
    await keys('\n<p>I like robots');
    ok('step 2', await until(() => has_('List three things')), ed.v);
    ed.goto(ed.line, 999);
    await keys('\n<ul>\n<li>A');
    ed.goto(ed.line, 999);
    await keys('\n<li>B');
    ed.goto(ed.line, 999);
    await keys('\n<li>C');
    ok('step 3, with the right spaces', await until(() => has_('Turn the title gold')), ed.v);
    ok('indented', /<ul>\n  <li>A<\/li>\n  <li>B<\/li>/.test(ed.v), ed.v);
    ed.goto(99, 999);
    await keys('\n<style>\nh1 { color: gold; }');
    ok('step 4: CSS', await until(() => has_('whole page dark')), ed.v);
    ok(
      'colour reaches the page without a reload',
      await until(async () => page.cur.css[0] && page.cur.css[0][0].includes('gold')),
    );
    const was = page.a;
    ed.goto(ed.line, 999);
    await keys('\nbody { background: #111; color: white; }');
    ok('step 5', await until(() => has_('nicer font')), ed.v);
    ok('still the same page, only new clothes', page.a === was);
    const i = ed.v.indexOf('gold;') + 5;
    ed.t.setSelectionRange(i, i);
    await keys(' font-size: 50px;');
    ok('step 6', await until(() => has_('Add a button')));
    const j = ed.v.indexOf('</ul>') + 5;
    ed.t.setSelectionRange(j, j);
    await keys('\n<button id="go">Click');
    ok('step 7', await until(() => has_('room and round')), ed.v);
    const k = ed.v.indexOf('</style>');
    ed.t.setSelectionRange(k - 1, k - 1);
    await keys('\nbutton { padding: 10px 20px; border-radius: 20px; }');
    ok('step 8', await until(() => has_('light up')), ed.v);
    ed.goto(ed.line, 999);
    await keys('\nbutton:hover { background: lime; }');
    ok('step 9', await until(() => has_('JavaScript now')), ed.v);
    ed.goto(99, 999);
    await keys('\n<script>\nlet score = 0;');
    ok('step 10', await until(() => has_('Get hold of')), ed.v);
    await keys('\nconst button = document.querySelector("#go");');
    ok('step 11', await until(() => has_('Count every click')), ed.v);
    await keys('\nbutton.addEventListener("click", () => {\nscore += 1;\nbutton.textContent = score;');
    ok('step 12', await until(() => has_('with the real number')), ed.v);
    ok('brackets closed by themselves', /score;\n\}\);?\n?/.test(ed.v) || /score;\n\s*\}\)/.test(ed.v), ed.v);
    await until(() => !page.b);
    await inPage({ do: 'click', at: '#go' });
    await inPage({ do: 'click', at: '#go' });
    ok('the button really counts', (await inPage({ do: 'look', at: '#go' })) === '2');
    ok('nothing was called a mistake', !trouble && !Object.keys(M.traps).some(x => M.traps[x].hits.length), M.traps);
    ok('stars for what you did yourself', level(M, 'html.h1', now()) >= 1 && M.stars['js.click'].own === 1, M.stars);
    return S.quests.page.i === 12 || ok('12 steps done', false, S.quests.page.i);
  },
  async mistakes() {
    M = mind();
    await fresh('t1.html');
    await keys('<h1>Hi');
    ed.goto(1, 999);
    await keys('\n<style>\nh1 {\ncolor: red\nfont-size: 40;\n}');
    ed.goto(1, 0);
    ok('a forgotten ; is found', await until(() => has_('A ; is missing'), 3000), $('#cards').textContent);
    ok('the line is red', !!$('.ink .err'));
    const i = ed.v.indexOf('red') + 3;
    ed.t.setSelectionRange(i, i);
    await keys(';');
    ed.goto(1, 0);
    ok('then the unit', await until(() => has_('The unit is missing'), 3000), $('#cards').textContent);
    const j = ed.v.indexOf('40') + 2;
    ed.t.setSelectionRange(j, j);
    await keys('px');
    ed.goto(1, 0);
    ok('then all is well', await until(() => !trouble, 3000));
    ok('new ideas: watched, not weak', M.traps.semi && M.traps.semi.state === 'watch' && !weak(M).length, M.traps);
    put_('<h1>Hi</h1>\n<script>\nconst b = document.querySelector("go");\nb.textContent = "x";\n</' + 'script>');
    ed.goto(1, 0);
    ok('null is explained', await until(() => has_('found nothing'), 3500), $('#cards').textContent);
    ok('with the right line', has_('Line 4'), $('#cards').textContent);
    put_('<script>\nlet i = 0;\nwhile (i < 5) {\n}\n</' + 'script>');
    ed.goto(1, 0);
    ok('an endless loop does not freeze the app', await until(() => has_('never ends'), 6000), $('#cards').textContent);
    put_('<p class="card">a</p>\n<style>\ncard { color: red; }\n</style>');
    ed.goto(1, 0);
    ok('a forgotten dot', await until(() => has_('needs a . in front'), 3500), $('#cards').textContent);
    put_('<p>ok</p>');
    ed.goto(1, 0);
    ok('clean again', await until(() => !trouble, 3000));
  },
  async battle() {
    S.quests = {};
    M = mind();
    M.placed = 1;
    await list();
    await startQuest('battle');
    const Q = QUESTS.battle.steps,
      on = n => until(() => S.quests.battle.i === n, 4000),
      say = async (...a) => {
        // answers the questions of the program, one by one
        for (const x of a) {
          const n = (run && run.out.length) || 0;
          if (!(await until(() => run && $('.con form') && /\? $/.test(run.out) && run.out.length >= n, 4000))) return;
          const i = $('.con input');
          i.value = x;
          i.form.requestSubmit();
          await Z(60);
        }
      },
      play_ = async (code, ...a) => {
        put_(code);
        const r = go();
        await say(...a);
        await Promise.race([r, Z(5000)]);
        if (run) stop();
      };
    ok('starts with the hero', has_('Your hero needs a name'));
    await play_('hero = "Aran"\nprint(hero)');
    ok('half a step is not enough', S.quests.battle.i === 0 && has_('not there yet'), $('#cards').textContent);
    const A = Q.map(s => s[4]);
    await play_(A[0]);
    ok('1 hero', await on(1), $('.con').textContent);
    await play_(A[0] + '\n' + A[1]);
    ok('2 dice', await on(2), $('.con').textContent);
    const top = 'import random\n' + A[0] + '\n';
    await play_(top + A[2]);
    ok('3 loop', await on(3), $('.con').textContent);
    const turn = A[3].replace(/\n/g, '\n    ');
    await play_(
      `${top}monster = 15\nwhile monster > 0:\n    ${turn}\n    print(monster, health)`,
      ...Array(15).fill('a'),
    );
    ok('4 choice', await on(4), $('.con').textContent);
    const dice = A[4],
      turn2 = turn.replace('random.randint(1, 6)', 'dice()');
    await play_(`${top}${dice}\nmonster = 15\nwhile monster > 0:\n    ${turn2}`, ...Array(15).fill('a'));
    ok('5 function', await on(5), $('.con').textContent);
    const back = A[5].replace(/\n/g, '\n    ');
    await play_(`${top}${dice}\nmonster = 5\nwhile monster > 0:\n    ${turn2}\n    ${back}`, ...Array(9).fill('a'));
    ok('6 it hits back', await on(6), $('.con').textContent);
    await play_(`${top}${dice}\n${A[6]}\nprint("A", name, "with", monster)`);
    ok('7 dictionary', await on(7), $('.con').textContent);
    await play_(`${top}${A[7]}`);
    ok('8 bag', await on(8), $('.con').textContent);
    await play_(`${top}${A[8]}\nprint(potions)`, 'cat');
    ok('9 no crash', await on(9), $('.con').textContent);
    await play_(`${top}${dice}\n${A[9]}\nm = Monster("Slime", 8)\nm.hit()\nprint(m.name, m.health)`);
    ok(
      '10 class: finished',
      (await on(10)) && (await until(() => has_('You built all of it'))),
      $('#cards').textContent,
    );
    ok('the answers are all good', !Object.keys(M.traps).some(x => M.traps[x].hits.length), M.traps);
    ok(
      'every shape has gaps',
      Q.every(s => /__/.test(s[3])),
    );
  },
  async website2() {
    S.quests = {};
    M = mind();
    M.placed = 1;
    for (const f of files) if (/^my-page/.test(f.name)) await api('/trash', { name: f.name });
    await list();
    await startQuest('page');
    const A = QUESTS.page.steps.map(s => s[4]),
      on = n => until(() => S.quests.page.i >= n && !page.b, 20000),
      css = [A[3], A[4], A[5], A[7], A[8]].join('\n').replace(/<\/?style>\n?/g, '');
    put_(`${A[0]}\n${A[1]}\n${A[2]}\n${A[6]}\n<style>\n${css}\n</style>\n`);
    ok('the answers of steps 1 to 9 work together', await on(9), [S.quests.page.i, ed.v, trouble]);
    const js = n => `<script>\nlet score = 0;\n${A[10]}\n${A[11]}\n${n}\n</` + 'script>',
      base = ed.v;
    put_(base + js(''));
    ok('steps 10 to 12', await on(12), [S.quests.page.i, trouble]);
    const tpl = A[11].replace('button.textContent = score;', A[12]);
    const all = x => base + `<script>\nlet score = 0;\n${A[10]}\n${x}\n</` + 'script>';
    put_(all(tpl));
    ok('step 13', await on(13), [S.quests.page.i, trouble]);
    const win = tpl.replace('\n});', '\n  ' + A[13].replace(/\n/g, '\n  ') + '\n});');
    put_(all(win));
    ok('step 14', await on(14), [S.quests.page.i, trouble, ed.v]);
    put_(all(win + '\n' + A[14]));
    ok('step 15: finished', (await on(15)) && (await until(() => has_('You built all of it'))), [
      S.quests.page.i,
      trouble,
    ]);
    await until(() => !page.b, 4000);
    for (let i = 0; i < 12; i++) await inPage({ do: 'click', at: '#go' });
    ok(
      'the game works',
      (await inPage({ do: 'look', at: 'h1' })) === 'Unstoppable!',
      await inPage({ do: 'look', at: 'h1' }),
    );
    ok('no mistakes were seen', !trouble, trouble);
  },
  /** Three more projects: each state must finish exactly one step, and nothing may be called a mistake */
  async projects() {
    const play_ = async (id, states, say) => {
      S.quests = {};
      M = mind();
      M.placed = 1;
      for (const f of files)
        if (f.name.startsWith(QUESTS[id].file.split('.')[0])) await api('/trash', { name: f.name });
      await list();
      await startQuest(id);
      for (let i = 0; i < states.length; i++) {
        put_(states[i]);
        if (QUESTS[id].lang === 'py') {
          const r = go();
          if (await until(() => run && $('.con form') && /\? $/.test(run.out), 3000)) {
            const x = $('.con input');
            x.value = say;
            x.form.requestSubmit();
          }
          await r;
        }
        const fine = await until(() => S.quests[id].i > i && !page.b, 9000);
        if (
          !ok(`${id} ${i + 1}: ${QUESTS[id].steps[i][1].slice(0, 46)}`, fine && S.quests[id].i === i + 1 && !trouble, [
            S.quests[id].i,
            trouble,
            ed.v,
          ])
        )
          return;
      }
      ok(id + ' is finished', await until(() => has_('You built all of it')), $('#cards').textContent);
      ok(
        id + ': every step has an idea and gaps',
        QUESTS[id].steps.every((s, i) => star_[starOf(QUESTS[id], i)] && /__/.test(s[3])),
        QUESTS[id].steps.filter((s, i) => !star_[starOf(QUESTS[id], i)] || !/__/.test(s[3])).map(s => s[1]),
      );
    };
    const A = id => QUESTS[id].steps.map(s => s[4]),
      bare = s => s.replace(/<\/?(style|script)>\n?/g, '');
    {
      const a = A('cards'),
        page_ = (html, ...css) => html + (css.length ? '\n<style>\n' + css.map(bare).join('\n') + '\n</style>' : ''),
        one = a[1],
        row = a[7];
      await play_('cards', [
        a[0],
        a[1],
        page_(one, a[2]),
        page_(one, a[2], a[3]),
        page_(one, a[3], a[4]),
        page_(one, a[3], a[5]),
        page_(one + '\n' + a[6], a[3], a[5]),
        page_(row, a[3], a[5]),
        page_(row, a[3], a[5], a[8]),
        page_(row, a[3], a[5], a[8], a[9]),
        page_(row, a[3], a[10], a[8], a[9]),
        page_(row, a[3], a[10], a[11], a[9]),
      ]);
    }
    {
      const a = A('catch'),
        css = a[1],
        js = (...x) => '\n<script>\n' + x.map(bare).join('\n') + '\n</' + 'script>',
        count = a[6].replace('score.textContent = points;', a[7]),
        clock = a[9].replace('document.title = time;', 'document.title = time;\n' + a[10]);
      await play_('catch', [
        a[0],
        a[0] + '\n' + css,
        a[0] + '\n' + css + js(a[2]),
        a[0] + '\n' + css + js(a[2], a[3]),
        a[0] + '\n' + css + js(a[2], a[3], a[4]),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[3], a[4]),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[3], a[4], a[6]),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[3], a[4], count),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[3], a[4], count, a[8]),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[3], a[4], count, a[8], a[9]),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[3], a[4], count, a[8], clock),
        a[5] + '\n' + a[0] + '\n' + css + js(a[2], a[11], a[4], count, a[8], clock),
      ]);
      await inPage({ do: 'click', at: '#star' });
      await inPage({ do: 'click', at: '#star' });
      ok(
        'catching counts',
        (await inPage({ do: 'look', at: '#score' })) === '2 stars caught',
        await inPage({ do: 'look', at: '#score' }),
      );
      ok('and the star moves', /px$/.test(await inPage({ do: 'look', at: '#star', css: 'left' })));
    }
    {
      const a = A('secret'),
        ask = 'text = input("Message? ")\n',
        tool = a[5].split('\n\n')[0],
        better = tool.replace('        secret += chr(ord(letter) + by)', a[7]);
      await play_(
        'secret',
        [
          a[0],
          ask + a[1],
          ask + a[2],
          ask + a[3],
          ask + a[4],
          a[5],
          tool + '\n\n' + ask + a[6],
          better + '\n\n' + ask + a[6],
          better + '\n\n' + ask + a[6] + '\n' + a[8],
          better + '\n\n' + ask + a[6] + '\n' + a[9],
        ],
        'hi you',
      );
      ok('the spy finds it', $('.con').textContent.includes('3 hi you'), $('.con').textContent);
    }
  },
  async python() {
    M = mind();
    for (let i = 0; i < 4; i++) learn(M, 'py.if', true, 'write', now() - i);
    await fresh('t2.py');
    await keys('x = 3\nif x = 3:\nprint("yes');
    ok('indents by itself', ed.v === 'x = 3\nif x = 3:\n    print("yes")', ed.v);
    ok('the little one explains', $('.lens').textContent.includes('shows "yes"'), $('.lens').textContent);
    press(document.body, 'r', { metaKey: true });
    ok('the mistake is explained', await until(() => has_('One = is too few'), 6000), $('#cards').textContent);
    ok('on line 2', has_('Line 2'));
    const i = ed.v.indexOf('= 3:');
    ed.t.setSelectionRange(i, i);
    await keys('=');
    await go();
    ok('runs', await until(() => $('.con').textContent.includes('yes'), 5000), $('.con').textContent);
    ok('you know if: a one-off', toast_().includes('one-off') && !weak(M).length && slips(M) === 1, toast_());
    for (let n = 0; n < 2; n++) {
      put_(`y${n} = 1\nif y${n} = 1:\n    print("a")`);
      await go();
      await until(() => trouble, 5000);
      put_(`y${n} = 1\nif y${n} == 1:\n    print("a")`);
      await go();
      await until(() => !trouble, 5000);
      window.SKIP = (window.SKIP || 0) + 864e5;
    }
    ok('the third time: a weak spot', weak(M)[0] === 'eq', M.traps);
    ok('and it says so', await until(() => has_('keeps coming back')), $('#cards').textContent);
    put_('name = input("Who? ")\nprint(f"Hi {name}")');
    const r = go();
    ok('asks', await until(() => $('.con form'), 5000));
    await until(() => $('.con').textContent.includes('Who?'));
    const inp = $('.con input');
    inp.value = 'Mia';
    inp.form.requestSubmit();
    ok('answers', await until(() => $('.con').textContent.includes('Hi Mia'), 4000), $('.con').textContent);
    await r;
    await slow();
    ok('slow motion knows the answer', !$('#film').hidden && film.f.out.includes('Hi Mia'), film.f);
    film.go(1);
    ok('shows the value', $('.film-vars').textContent.includes('Mia'), $('.film-vars').textContent);
    ok('the little one walks along', $('.lens').style.transform.includes(`${(filmLine - 1) * ed.lh}px`), [
      filmLine,
      $('.lens').style.transform,
    ]);
    film.go(99);
    ok('the end', $('.film-say').textContent.includes('The end'));
    put_('while True:\n    pass');
    go();
    await until(() => run && run.id);
    await Z(2700);
    ok('stop shows', $('#run').textContent.includes('Stop'));
    stop(true);
    ok('an endless loop is explained', has_('never ended'), $('#cards').textContent);
    right();
    put_('for i in range(3):\n    print(i)\n');
    await go();
    ok('digits', await until(() => $('.con').textContent.includes('0\n1\n2')), $('.con').textContent);
    put_(
      'import random\ntotal = 0\nfor i in range(3):\n    hit = random.randint(1, 50)\n    total += hit\n    print(hit)\nprint(total)',
    );
    await go();
    ok('the little one knows what really happened', await until(() => HAPPENED, 4000), HAPPENED);
    const said = $('.con').textContent.match(/^\d+$/gm) || [];
    ok('and it is the same run', valuesOf(4) === `hit was ${said.slice(0, 3).join(', ')}`, [valuesOf(4), said]);
    ok('loops count', valuesOf(3) === 'i was 0, 1, 2' && valuesOf(6) === 'happened 3 times', [
      valuesOf(3),
      valuesOf(6),
    ]);
    ed.goto(4, 0);
    ok('it says so next to the line', $('.lens').textContent.includes('hit was'), $('.lens').textContent);
    await slow();
    ok('slow motion shows the same run', film.f.plain.trim().startsWith(said[0] + '\n'), film.f.plain);
    put_('def f(a):\n    b = a * 2\n    return b\nx = f(4)\nprint(x)');
    await go();
    await until(() => HAPPENED && HAPPENED.L[2], 4000);
    ok('inside functions too', valuesOf(2) === 'b was 8' && valuesOf(4) === 'x was 8', [valuesOf(2), valuesOf(4)]);
    put_('bag = []\nbag = bag.append(1)\n');
    ed.goto(2, 0);
    ok(
      'a famous trap is seen while you type',
      (await until(() => has_('turns bag into None'), 5000)) && $('.lens').textContent.includes('careful'),
      [$('#cards').textContent, $('.lens').textContent],
    );
    put_('bag = []\nbag.append(1)\n');
    ok(
      'and it is gone when you repair it',
      (await until(() => !has_('turns bag into None'), 5000)) && M.stars['py.append'].p > 0.3,
      M.stars['py.append'],
    );
    put_('import os\nx = 1\nprint(x)');
    await go();
    await Z(300);
    ok('never runs something risky twice', !HAPPENED, HAPPENED);
    M = mind();
    put_('print(y)');
    await go();
    await until(() => trouble, 4000);
    await fresh('t6.py');
    ok('leaving a mistake is no verdict', !M.open && !M.traps.name, M.traps);
    put_('abc = 1');
    ed.t.setSelectionRange(0, 3);
    ed.moved();
    ok('marking something offers an explanation', await until(() => !$('.chip').hidden, 1500));
    $('.chip').click();
    ok('and explains', await until(() => has_('What does this do?')), $('#cards').textContent);
    await api('/trash', { name: 't6.py' });
  },
  async editor() {
    await fresh('t3.py');
    await keys('def go(a):\nfor i in range(a):\nif i:\nreturn i');
    ok('deeper and deeper', ed.v === 'def go(a):\n    for i in range(a):\n        if i:\n            return i', ed.v);
    await keys('\nx');
    ok('after return it goes back', ed.v.endsWith('\n        x'), ed.v);
    press(ed.t, 'Backspace');
    press(ed.t, 'Backspace');
    ok('backspace takes a whole step', ed.v.endsWith('\n    '), JSON.stringify(ed.v.slice(-12)));
    put_('a\nb\nc');
    ed.goto(2, 0);
    press(ed.t, 'ArrowUp', { altKey: true });
    ok('moves a line', ed.v === 'b\na\nc', ed.v);
    press(ed.t, '/', { metaKey: true });
    ok('a note', ed.v === '# b\na\nc', ed.v);
    press(ed.t, '/', { metaKey: true });
    ok('and back', ed.v === 'b\na\nc', ed.v);
    await Z(60);
    press(ed.t, 'd', { metaKey: true });
    ok('doubles', ed.v === 'b\nb\na\nc', ed.v);
    press(ed.t, 'z', { metaKey: true });
    ok('undo', ed.v === 'b\na\nc', ed.v);
    put_('');
    await keys('one two  three');
    const U = [];
    for (let i = 0; i < 3; i++) {
      press(ed.t, 'z', { metaKey: true });
      U.push(ed.v);
    }
    ok('undo goes word by word', U.join('|') === 'one two|one|', U);
    press(ed.t, 'z', { metaKey: true, shiftKey: true });
    ok('and back again', ed.v === 'one', ed.v);
    await keys('!');
    ok('a new thing after undo', ed.v === 'one!' && !ed.undo(1), ed.v);
    put_('import random\n');
    ed.goto(2, 0);
    await keys('random.ra');
    ok('the list opens', !ed.pop.hidden && ed.pop.textContent.includes('a whole number'), ed.pop.textContent);
    press(ed.t, 'Tab');
    ok('Tab takes it', ed.v.endsWith('random.randint()'), ed.v);
    ok('the cursor is inside', ed.v[ed.t.selectionStart] === ')');
    put_('x = ____\ny = ____');
    ed.goto(1, 2);
    press(ed.t, 'Tab');
    ok('Tab jumps to a gap', ed.v.slice(ed.t.selectionStart, ed.t.selectionEnd) === '____');
    await keys('5');
    press(ed.t, 'Tab');
    await keys('6');
    ok('and the next', ed.v === 'x = 5\ny = 6', ed.v);
    put_('');
    shade('for i in range(3):\n    print(i)');
    ok('pale letters', !!$('.ghost'));
    await keys('for i in range(3):\n');
    ok('follow you', $('.ghost') && $('.ghost').textContent === 'print(i)', $('.ghost') && $('.ghost').textContent);
    await keys('print(i)');
    ok('until it is done', !ed.ghost && ed.v === 'for i in range(3):\n    print(i)', ed.v);
    put_('print("(")\nx = [1, (2)]');
    ok('nothing is lost', ed.ink.textContent.replace(/\u200b/g, '') === ed.v.replace(/\n/g, ''));
    const big = Array(1500).fill('for i in range(10): print(f"{i} times", i)').join('\n');
    put_(big);
    let t = performance.now();
    ed.goto(700, 5);
    await keys('abc');
    t = (performance.now() - t) / 3;
    ok('quick in a long file: ' + t.toFixed(0) + ' ms a key', t < 60, t);
    put_('');
    await keys("it's");
    ok("the ' in it's", ed.v === "it's", ed.v);
    put_('');
    await keys('print("a")');
    ok('no double brackets', ed.v === 'print("a")', ed.v);
  },
  async lessons() {
    M = mind();
    S.m = M;
    await fresh('t4.py');
    let n = 0,
      bad = [];
    for (const k of Object.keys(TEACH)) {
      const l = k.split('.')[0];
      if (l === 'py') continue;
      for (const g of TEACH[k].g) {
        const d = g(R());
        if (!['fix', 'write'].includes(d.t)) continue;
        n++;
        if (l === 'js') {
          const r = await tryJs(d, d.sol);
          let y = false;
          try {
            y = !r.err && d.ok(d.sol, r.out, r.d);
          } catch (e) {}
          if (!y) bad.push([k, d.sol, r]);
          const q = await tryJs(d, d.c);
          let z = false;
          try {
            z = !q.err && d.ok(d.c, q.out, q.d);
          } catch (e) {}
          if (z) bad.push([k, 'start is right', d.c]);
        }
      }
      if (l === 'js') {
        const r = await tryJs({ html: TEACH[k].html, wait: 500 }, TEACH[k].demo);
        if (r.err) bad.push([k, 'demo', r.err]);
      }
    }
    for (const k in TRAPS)
      if (TRAPS[k].star.startsWith('js'))
        for (const g of TRAPS[k].g) {
          const d = g(R());
          if (d.t !== 'fix') continue;
          n++;
          const r = await tryJs(d, d.sol);
          if (r.err || !d.ok(d.sol, r.out, r.d)) bad.push(['trap ' + k, d.sol, r]);
          const q = await tryJs(d, d.c);
          if (!q.err && d.ok(d.c, q.out, q.d)) bad.push(['trap ' + k, 'start is right']);
        }
    ok(n + ' web exercises really work', !bad.length, bad);
    const b_ = '<button>Press</button>';
    ok(
      'written differently, but the same look: right',
      await sameLook(b_, 'button{padding:20px 20px 20px 20px}', 'button { padding: 20px; }', ''),
    );
    ok('another look: wrong', !(await sameLook(b_, 'button{padding:21px}', 'button { padding: 20px; }', '')));
    ok('what cannot be seen does not count', !(await sameLook('<a href="#">L</a>', '', 'a:hover { color: red; }', '')));
    ok('colours in another way', await sameLook('<h2>x</h2>', 'h2{color:rgb(255,0,0)}', 'h2 { color: red; }', ''));
    ok(
      'HTML written differently',
      sameTree("<A href='https://x.y'>\n Click me </A>", '<a href="https://x.y">Click me</a>') &&
        !sameTree('<p>a</p>', '<p>b</p>'),
    );
    play('x', [
      {
        key: 'css.space',
        g: () => ({
          t: 'write',
          q: 'Give the button 20px of room inside.',
          c: '',
          html: b_,
          sol: 'button { padding: 20px; }',
          ok: c => /padding:\s*20px;/.test(c),
          why: 'x',
        }),
      },
    ]);
    SH.eds[0].type('button { padding: 20px 20px }', 0, 0);
    clickText('Check', sheet);
    ok('and the exercise says yes', await until(() => $('.verdict.r', sheet), 6000), $('.les', sheet).textContent);
    closeSheet();
    lesson('py.for');
    ok(
      'knows what is missing',
      stillMissing('.row { display: flex; gap: 9px; }', '.row { display: flex; }') === 'Still missing: `gap`.' &&
        /numbers/.test(stillMissing('h1 { font-size: 30px; }', 'h1 { font-size: 20px; }')) &&
        stillMissing('print(x)', 'print(x)') === '',
      stillMissing('.row { display: flex; gap: 9px; }', '.row { display: flex; }'),
    );
    ok('a lesson opens', !sheet.hidden && $('.les h1').textContent.includes('for'));
    ok(
      'its example ran',
      await until(() => $('.res', sheet).textContent.includes('owl'), 5000),
      $('.res', sheet).textContent,
    );
    clickText('Let me try', sheet);
    let guard_ = 0;
    while (SH && SH.items[SH.i] && guard_++ < 12) {
      const d = SH.items[SH.i].d;
      if (d.t === 'pick') $('.ans [data-i="0"]', sheet).click();
      else if (d.t === 'type') {
        $('.say-in', sheet).value = d.a;
        clickText('Check', sheet);
      } else {
        const e = SH.eds[0];
        e.type(d.sol, 0, e.v.length);
        clickText(/Run/.test($('.sh-bot .key', sheet).textContent) ? 'Run and check' : 'Check', sheet);
      }
      if (!(await until(() => $('.verdict.r', sheet), 7000))) {
        ok('exercise ' + d.q, false, $('.les', sheet).textContent);
        break;
      }
      clickText('Go on', sheet);
      await Z(30);
    }
    ok('ends with a list', $('.les h1').textContent.includes('All of it right'), $('.les').textContent);
    ok('the star is lit', level(M, 'py.for', now()) >= 2, M.stars['py.for']);
    clickText('Back to my code', sheet);
    ok('back', sheet.hidden);
    recall('py.list');
    const q = SH.items[0].d;
    clickText('Show me', sheet);
    ok('show me teaches', !!$('.verdict', sheet) && M.stars['py.list'].p < 0.3, M.stars['py.list']);
    ok('and asks again with new numbers', SH.items.length === 2);
    closeSheet();
    placement();
    let c = 0;
    while (SH && SH.o.place && SH.items[SH.i] && c++ < 9) {
      const it = SH.items[SH.i],
        i = STARS.py.findIndex(s => 'py.' + s.id === it.key),
        d = it.d;
      if (i < 9) {
        if (d.t === 'pick') $('.ans [data-i="0"]', sheet).click();
        else if (d.t === 'type') {
          $('.say-in', sheet).value = d.a;
          clickText('Check', sheet);
        } else {
          SH.eds[0].type(d.sol, 0, SH.eds[0].v.length);
          clickText('Run and check', sheet);
          await until(() => $('.verdict.r', sheet), 6000);
        }
        clickText('Go on', sheet);
      } else {
        clickText('I do not know', sheet);
        clickText('Go on', sheet);
      }
      await Z(20);
    }
    const kn = STARS.py.filter(s => level(M, s.key, now()) >= 2).length;
    ok('finds my level (' + c + ' questions, ' + kn + ' known)', c <= 7 && kn >= 7 && kn <= 11, kn);
    closeSheet();
    M.traps.eq = { star: 'py.if', hits: [{ at: 1, line: 'if a = 1:' }], slips: [], state: 'weak', step: 0, due: now() };
    side('learn');
    ok('weak spot is listed with your own line', $('#side').textContent.includes('if a = 1:'), $('#side').textContent);
    $('.weak [data-d]').click();
    ok('practice opens', SH && SH.items.every(x => x.trap === 'eq'));
    closeSheet();
    five();
    ok('five minutes starts with the weak spot', SH && SH.items[0].trap === 'eq', SH && SH.items.map(x => x.key));
    closeSheet();
    skyMap();
    ok('the sky has every star', $$('.st').length === ALL.length);
    $('.st[data-s="css.flex"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    ok('a star tells', $('.sky-card').textContent.includes('next to each other'));
    closeSheet();
    side('learn');
  },
  /** Making, renaming, closing and deleting, with the real buttons: this is where people lose work */
  async desk() {
    const box = () => $('.ask-box'),
      names = async () => (await api('/files')).files.map(f => f.name),
      menu = async n => {
        side('');
        side('files');
        await list();
        $(`#side .fi[data-n="${n}"] [data-m]`).click();
        await until(box);
      };
    for (const n of await names()) await api('/trash', { name: n });
    S.tabs = [];
    S.quests = {};
    cur = '';
    open = {};
    stamps = {};
    await list();
    hello();
    newFile();
    ok('asks for a name', !!box());
    $('.ask-box input').value = 'my game';
    $('.ask-box [data-k=py]').click();
    clickText('Make it', box());
    ok('a new file opens', await until(() => cur === 'my game.py'), cur);
    await keys('print("one")');
    newFile();
    $('.ask-box input').value = 'page/../../evil';
    $('.ask-box [data-k=html]').click();
    clickText('Make it', box());
    await until(() => cur !== 'my game.py');
    ok('a wild name becomes a harmless one', /^[^/]*evil\.html$/.test(cur) && !cur.startsWith('.'), cur);
    ok('the first file was saved on the way', (await api('/read', { name: 'my game.py' })).text === 'print("one")');
    newFile('py');
    $('.ask-box input').value = 'my game';
    clickText('Make it', box());
    ok('never over an old file', await until(() => /already a file/.test(toast_())), toast_());
    clickText('Cancel', box());
    await openFile('my game.py');
    await keys('');
    ed.goto(1, 99);
    await keys('\nprint("two")');
    await menu('my game.py');
    $('.ask-box input').value = 'battle two';
    clickText('Rename', box());
    ok('renamed while it is open', await until(() => cur === 'battle two.py'), cur);
    ok(
      'with everything that was just typed',
      (await api('/read', { name: 'battle two.py' })).text === 'print("one")\nprint("two")' &&
        ed.v === 'print("one")\nprint("two")',
      ed.v,
    );
    ok('the old name is gone', !(await names()).includes('my game.py'));
    await keys('\nprint("three")');
    await closeTab('battle two.py');
    ok('closing saves too', (await api('/read', { name: 'battle two.py' })).text.endsWith('print("three")'));
    await openFile('battle two.py');
    ok('and it opens again', ed.v.endsWith('print("three")') && !ed.undo(-1), ed.v);
    await menu('battle two.py');
    clickText('Delete', box());
    ok(
      'deleted',
      (await until(async () => true)) &&
        (await until(() => cur !== 'battle two.py')) &&
        !(await names()).includes('battle two.py'),
      cur,
    );
    ok('the Trash has it', /Trash/.test(toast_()), toast_());
    for (const n of await names()) await api('/trash', { name: n });
    await list();
    S.tabs = [];
    cur = '';
    hello();
    await keys('x', $('.dream input'));
    ok(
      'with no file open nothing breaks',
      $('#hello').hidden === false && !$('.lens').textContent.includes('undefined'),
    );
    go();
    slow();
    ed.undo();
    side('past');
    side('');
    ok('and the buttons do nothing harmful', !(await names()).length, await names());
  },
  async files() {
    await fresh('t5.py');
    await keys('print(1)');
    await saveNow();
    ok('saved', (await api('/read', { name: 't5.py' })).text === 'print(1)');
    T.saved = '';
    await Z(20);
    put_('print(2)');
    await saveNow();
    await api('/write', { name: 't5.py', text: 'outside' });
    put_('print(3)');
    await saveNow();
    ok('a clash asks', await until(() => $('.ask-box')));
    clickText('Keep mine', $('.ask-box'));
    await until(() => !$('.ask-box'));
    await Z(300);
    ok('mine is kept', (await api('/read', { name: 't5.py' })).text === 'print(3)');
    side('past');
    ok('the past has versions', await until(() => $$('#side [data-at]').length >= 2));
    const old = $$('#side [data-at]').pop();
    old.click();
    ok('an old one shows', await until(() => $('#pastv')));
    clickText('Bring it back', $('#pastv'));
    ok('and comes back', ed.v !== 'print(3)', ed.v);
    side('files');
    ok('files are listed', $('#side').textContent.includes('t5.py'));
    await fresh('a.css');
    await keys('h1 { color: tomato; }');
    ok('CSS alone gets a test page', await until(() => page.cur && page.cur.page.includes('A title')));
    await fresh('b.js');
    await keys('console.log("hey", [1,2])');
    ok(
      'JavaScript alone talks',
      await until(() => $('#log').textContent.includes('hey [1, 2]')),
      $('#log').textContent,
    );
    await api('/write', {
      name: 'w.html',
      text: '<link rel="stylesheet" href="a.css"><h1>T</h1><script src="b.js"></' + 'script>',
    });
    await list();
    await openFile('w.html');
    ok('a page with its files', await until(() => $('#log').textContent.includes('hey')));
    await openFile('a.css');
    ok('from the CSS you see the real page', await until(() => T.pageOf === 'w.html'));
    put_('h1 { color: blue; }');
    ok('and changing it shows at once', await until(() => page.cur.css[0] && page.cur.css[0][0].includes('blue')));
    ok(
      'find',
      (() => {
        $('#find').hidden = false;
        $('#find input').value = 'blue';
        find(0);
        const r = $('#find span').textContent;
        endFind();
        return r;
      })() === '1 / 1',
    );
    for (const f of ['t1.html', 't2.py', 't3.py', 't4.py', 't5.py', 'a.css', 'b.js', 'w.html'])
      try {
        await api('/trash', { name: f });
      } catch (e) {}
    S.tabs = [];
    cur = '';
    await list();
    hello();
    side('');
  },
  async more() {
    M = mind();
    S.m = M;
    M.placed = 1;
    S.made = [];
    lesson('py.while');
    await until(() => $('.res', sheet).textContent.includes('Landed'), 5000);
    clickText('Watch it slowly', sheet);
    ok('slow motion inside a lesson', await until(() => $('.film', sheet), 5000));
    ok(
      'it plays by itself',
      await until(() => parseInt($('.film-n', sheet).textContent) > 2, 6000),
      $('.film-n', sheet) && $('.film-n', sheet).textContent,
    );
    closeSheet();
    side('learn');
    $('#wish').value = 'A tiny hello program';
    make('A tiny hello program', 'py');
    ok(
      'the first step comes before the plan is ready',
      await until(() => cur === 'tiny-hello-program.py' && has_('Shows a greeting'), 5000),
      cur,
    );
    ok('still planning', S.made[0].steps.length < 3 && S.made[0].growing, S.made[0]);
    ok('the rest follows', await until(() => S.made[0].steps.length === 3 && !S.made[0].growing, 6000), S.made[0]);
    clickText('Check me', cards.quest);
    ok('nothing there: it says so', await until(() => has_('nothing here yet'), 4000), $('#cards').textContent);
    await keys('print("hi")');
    clickText('Check me', cards.quest);
    ok(
      'there: on to the next',
      await until(() => S.made[0].i === 1 && has_('Counts to three'), 5000),
      $('#cards').textContent,
    );
    clickText('Show the shape', cards.quest);
    ok(
      'a shape with gaps',
      $('.more', cards.quest).textContent.includes('range(____)'),
      $('.more', cards.quest).textContent,
    );
    clickText('Show the answer', cards.quest);
    clickText('Type it over', cards.quest);
    ok('pale letters on a new line', !!ed.ghost && ed.line === 2, ed.v);
    await keys('for i in range(3):\nprint(i)');
    ok('typed over', ed.v === 'print("hi")\nfor i in range(3):\n    print(i)' && !ed.ghost, ed.v);
    clickText('Check me', cards.quest);
    ok('and on', await until(() => S.made[0].i === 2, 5000));
    S.quests = {};
    for (const f of files) if (/^my-page/.test(f.name)) await api('/trash', { name: f.name });
    await list();
    await startQuest('page');
    put_('<div role="heading">My way</div>');
    await Z(1500);
    ok('another way is not recognised by itself', S.quests.page.i === 0 && $('[data-a=mine]').hidden);
    myWay();
    $('[data-a=mine]').click();
    ok(
      'but there is a way on: I did it my own way',
      await until(() => S.quests.page.i === 1, 5000),
      $('#cards').textContent,
    );
    await openFile('tiny-hello-program.py');
    A_.value = 'what does range do?';
    $('#ask').requestSubmit();
    ok(
      'the checked fact comes first',
      $('.sure') &&
        $('.sure').textContent.includes('before every round') === false &&
        $('.sure').textContent.length > 20,
      $('#cards').textContent,
    );
    ok('says that it is waking up', await until(() => has_('I am waking up'), 2000), $('#cards').textContent);
    ok('Aran-1 answers', await until(() => has_('Think about')), $('#cards').textContent);
    ok('code words look like code', $('.card .ai code.in') && $('.card .ai code.in').textContent === 'range');
    ok(
      'an answer can never become part of the app',
      $('.ai').textContent.includes('<b>not html</b>'),
      $('.ai').innerHTML,
    );
    clickText('Think harder');
    ok('think harder', await until(() => has_('deep')));
    put_('x = 1\nprint(y)');
    await go();
    await until(() => has_('does not know y'), 6000);
    clickText('Show me the fix');
    ok('the fix', await until(() => has_('It works because')));
    clickText('Put it in');
    ok('goes to the right line', ed.v === 'x = 1\nprint("answer")', ed.v);
    ok('help is remembered', M.open && M.open.helped === true, M.open);
    await fresh('k.html');
    await keys(
      '<button id="b">Go</button>\n<h2>Two</h2>\n<script>\nlocalStorage.setItem("best", 7);\nconsole.log("best", localStorage.getItem("best"));\nconsole.log(typeof parent.KEY);',
    );
    ok(
      'a page can save things',
      await until(() => $('#log').textContent.includes('best 7'), 4000),
      $('#log').textContent,
    );
    put_(
      '<script>\nlet r = "safe";\ntry { r = parent.document.title } catch (e) { r = "closed" }\nconsole.log(r);\nfetch("http://127.0.0.1:' +
        location.port +
        '/files", {method: "POST", body: "{}"}).then(r => r.text()).then(t => console.log("GOT", t)).catch(() => console.log("no way in"));\n</' +
        'script>',
    );
    ok(
      'but never reach the app',
      await until(() => $('#log').textContent.includes('closed') && $('#log').textContent.includes('no way in'), 4000),
      $('#log').textContent,
    );
    put_('<h1>A</h1>\n<p>B</p>');
    await until(() => page.cur && page.cur.page.includes('B</p>') && !page.b, 4000);
    wand(true);
    await Z(100);
    const id = page.a.no;
    onPage('pick', { line: 2 }, page.cur);
    ok('from the page to the code', ed.line === 2 && !wandOn, ed.line);
    zoom(2);
    ok('bigger', S.set.size === 17 && getComputedStyle(ed.ink).fontSize === '17px', S.set.size);
    zoom(-2);
    S.set.day = 1;
    dress();
    ok(
      'light colours',
      getComputedStyle(document.body).backgroundColor !== 'rgb(14, 12, 36)',
      getComputedStyle(document.body).backgroundColor,
    );
    S.set.day = 0;
    dress();
    await lastWords();
    const st = (await api('/state')).state;
    ok('everything is remembered', st.made[0].i === 2 && st.m.stars, Object.keys(st));
  },
};
window.robot = async (...w) => {
  OUT.length = 0;
  window.SKIP = 0;
  S.set.calm = false;
  for (const k of w.length ? w : Object.keys(TESTS)) {
    OUT.push('== ' + k);
    const t = Date.now();
    try {
      await TESTS[k]();
    } catch (e) {
      ok(k + ' stopped', false, e.stack);
    }
    OUT.push(`   ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  window.SKIP = 0;
  return OUT.filter(x => !x.startsWith('ok')).join('\n') + `\n${OUT.filter(x => x.startsWith('ok')).length} ok`;
};
