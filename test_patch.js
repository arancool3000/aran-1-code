// Does code from Aran-1 land in the right place? node test_patch.js
const { putAt } = require('./patch.js'),
  { factsFor, FACTS } = require('./facts.js');
let bad = 0;
const put = (file, code, at, line) => {
  const F = file.split('\n'),
    p = putAt(file, code, at || 0, line);
  return [...F.slice(0, p.from), ...p.lines, ...F.slice(p.to)].join('\n');
};
const ok = (n, got, want) => {
  const c = got === want;
  console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : `\n--- got\n${got}\n--- wanted\n${want}`);
  c || bad++;
};
const age = 'age = input("Age? ")\nif age > 12:\n    print("teen")\n';
ok(
  'the whole file again, one line more',
  put(age, 'age = input("Age? ")\nage = int(age)\nif age > 12:\n    print("teen")', 3),
  'age = input("Age? ")\nage = int(age)\nif age > 12:\n    print("teen")\n',
);
ok(
  'the whole file again, one line repaired',
  put(age, 'age = int(input("Age? "))\nif age > 12:\n    print("teen")', 3),
  'age = int(input("Age? "))\nif age > 12:\n    print("teen")\n',
);
ok(
  'only the repaired line',
  put(age, 'age = int(input("Age? "))', 2, 1),
  'age = int(input("Age? "))\nif age > 12:\n    print("teen")\n',
);
const loop = 'lives = 3\nwhile lives > 0:\n    hit = input("Hit? ")\n    lives -= hit\n    print(lives)\nprint("end")';
ok(
  'a repaired line deeper in',
  put(loop, 'hit = int(input("Hit? "))', 0, 3),
  loop.replace('input("Hit? ")', 'int(input("Hit? "))'),
);
ok(
  'a piece from the middle',
  put(loop, '    hit = int(input("Hit? "))\n    lives -= hit', 0),
  loop.replace('input("Hit? ")', 'int(input("Hit? "))'),
);
ok(
  'a piece without its spaces',
  put(loop, 'hit = int(input("Hit? "))\nlives -= hit', 0),
  loop.replace('input("Hit? ")', 'int(input("Hit? "))'),
);
ok('something new under the cursor', put('x = 1\nprint(x)', 'y = 2\nprint(y)', 0), 'x = 1\ny = 2\nprint(y)\nprint(x)');
ok(
  'something new inside a loop',
  put('for i in range(3):\n    print(i)\nprint("end")', 'total = i * 2', 1),
  'for i in range(3):\n    print(i)\n    total = i * 2\nprint("end")',
);
ok('after a colon', put('def go():\n', 'return 5', 0), 'def go():\n    return 5\n');
ok('on an empty line', put('x = 1\n\nprint(x)', 'y = 2', 1), 'x = 1\ny = 2\nprint(x)');
ok('an empty file', put('', 'print(1)', 0), 'print(1)');
const page = '<h1>Hi</h1>\n<style>\n  h1 {\n    color: red\n    font-size: 30px;\n  }\n</style>';
ok(
  'CSS, a missing ;',
  put(page, 'h1 {\n  color: red;\n  font-size: 30px;\n}', 0),
  page.replace('color: red', 'color: red;'),
);
const js =
  '<button id="go">Go</button>\n<script>\n  const b = document.querySelector("go");\n  b.addEventListener("click", hi());\n</script>';
ok('JavaScript, one line', put(js, 'const b = document.querySelector("#go");', 0, 2), js.replace('"go")', '"#go")'));
ok('nothing twice', put(js, js, 0), js);
ok(
  'if becomes ==',
  put('n = 3\nif n = 3:\n    print("x")', 'if n == 3:\n    print("x")', 0, 1),
  'n = 3\nif n == 3:\n    print("x")',
);
const f = factsFor(['html', 'css', 'js'], 'why do i need position: absolute here?', '', '<div id="game">');
ok('the right fact for a question', String(/nearest parent/.test(f[0])), 'true');
ok(
  'never too many',
  String(Math.max(...Object.keys(FACTS).map(l => factsFor([l], FACTS[l].map(x => x[1]).join(' '), '', '').length))),
  '5',
);
console.log(bad ? 'FAILED ' + bad : 'all good');
process.exit(bad ? 1 : 0);
