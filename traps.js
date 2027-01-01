// Mistakes it can recognise. Each has a name, belongs to an idea, says why it happens, and has its own exercises.
const say_ = a => `print(${a})`;
const TRAPS = {
  colon: {
    star: 'py.if',
    name: 'forgetting the :',
    why: '`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `try` and `with` all end with a colon. It says: now come the lines that belong to me.',
    g: [
      r => {
        const a = r.n(2, 4);
        return {
          t: 'fix',
          q: 'Something small is missing.',
          c: `for i in range(${a})\n    print(i)`,
          sol: `for i in range(${a}):\n    print(i)`,
          ok: (c, o) => o.trim().split('\n').length === a && /for/.test(c),
          why: 'A line that has others belonging to it ends with :',
        };
      },
      r => ({
        t: 'pick',
        q: 'Which line needs no colon?',
        a: ['x = 5', 'else', 'def go()'],
        why: 'Only lines that start a block need one.',
      }),
      r => {
        const x = r.of(THINGS);
        return {
          t: 'fix',
          q: 'Two small things are missing.',
          c: `bag = ["${x}"]\nif "${x}" in bag\n    print("yes")\nelse\n    print("no")`,
          sol: `bag = ["${x}"]\nif "${x}" in bag:\n    print("yes")\nelse:\n    print("no")`,
          ok: (c, o) => o.trim() === 'yes' && /else/.test(c),
          why: 'else needs one too.',
        };
      },
    ],
  },
  eq: {
    star: 'py.if',
    name: '= instead of ==',
    why: '`=` puts a value into a name. `==` asks if two things are the same. After `if`, `elif` and `while` you almost always want to ask.',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'fix',
          q: 'It should ask, not put in.',
          c: `n = ${a}\nif n = ${a}:\n    print("same")`,
          sol: `n = ${a}\nif n == ${a}:\n    print("same")`,
          ok: (c, o) => o.trim() === 'same' && /==/.test(c),
          why: 'Say it out loud: "is n the same as..." That is ==.',
        };
      },
      r => ({
        t: 'pick',
        q: 'You want to know if the guess is right.',
        a: ['if guess == secret:', 'if guess = secret:', 'if guess: = secret'],
        why: 'Asking is ==.',
      }),
      r => {
        const a = r.n(1, 9),
          b = r.of([a, a, a + 1]);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `a = ${a}\nb = ${b}\nprint(a == b)`,
          a: a === b ? 'True' : 'False',
          why: '== gives an answer: True or False.',
        };
      },
    ],
  },
  bracket: {
    star: 'py.print',
    name: 'brackets that do not match',
    why: 'Each `(` `[` `{` needs its partner. Python often complains about the line AFTER the mistake, because it is still waiting.',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'fix',
          q: 'Count the brackets.',
          c: `print((${a} + ${b}) * 2\nprint("done")`,
          sol: `print((${a} + ${b}) * 2)\nprint("done")`,
          ok: (c, o) => o.trim() === `${(a + b) * 2}\ndone`,
          why: 'Two were opened, one was closed.',
        };
      },
      r => {
        const a = r.n(5, 15);
        return {
          t: 'fix',
          q: 'Something is still open.',
          c: `print(int(str(${a}) + 1)`,
          sol: `print(int(str(${a})) + 1)`,
          ok: (c, o) => o.trim() === `${a + 1}`,
          why: 'Read from the inside out: str( ) closes, then int( ), then print( ).',
        };
      },
    ],
  },
  quote: {
    star: 'py.print',
    name: 'a quote that is missing',
    why: "A text starts and ends with the same quote. A `'` inside `' '` ends it too early: use `\" \"` around it then.",
    g: [
      r => ({
        t: 'fix',
        q: 'The text ends too early.',
        c: "print('It's me')",
        sol: 'print("It\'s me")',
        ok: (c, o) => o.trim() === "It's me",
        why: "The ' in It's closed the text. With \" around it, that cannot happen.",
      }),
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'fix',
          q: 'What is missing?',
          c: `print("Hello ${n})`,
          sol: `print("Hello ${n}")`,
          ok: (c, o) => o.trim() === `Hello ${n}`,
          why: 'Every text needs its second quote.',
        };
      },
    ],
  },
  indent: {
    star: 'py.if',
    name: 'spaces in front that do not fit',
    why: 'The spaces say what belongs together. After a : the next lines go 4 to the right, and lines of the same group start at exactly the same place.',
    g: [
      r => {
        const a = r.n(2, 4);
        return {
          t: 'fix',
          q: 'Go! should come every round, End only once.',
          c: `for i in range(${a}):\nprint("Go!")\nprint("End")`,
          sol: `for i in range(${a}):\n    print("Go!")\nprint("End")`,
          ok: (c, o) => o.trim() === [...Array(a).fill('Go!'), 'End'].join('\n'),
          why: 'What belongs to the loop is moved to the right.',
        };
      },
      r => {
        const a = r.n(2, 4);
        return {
          t: 'type',
          q: 'How often is hi shown?',
          c: `for i in range(${a}):\n    x = i\nprint("hi")`,
          cnt: 'hi',
          a: '1',
          why: 'print is not moved to the right, so it comes after the loop.',
        };
      },
      r => ({
        t: 'fix',
        q: 'One line stands wrong.',
        c: 'x = 3\nif x > 1:\n    print("a")\n      print("b")',
        sol: 'x = 3\nif x > 1:\n    print("a")\n    print("b")',
        ok: (c, o) => o.trim() === 'a\nb' && /if/.test(c),
        why: 'The same group, the same place.',
      }),
    ],
  },
  name: {
    star: 'py.var',
    name: 'using a name before it has a value',
    why: 'Python reads from top to bottom. When it meets a name, that name must already have a value, spelled exactly the same.',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'fix',
          q: 'It does not know total.',
          c: `for i in range(3):\n    total += ${a}\nprint(total)`,
          sol: `total = 0\nfor i in range(3):\n    total += ${a}\nprint(total)`,
          ok: (c, o) => o.trim() === `${3 * a}` && /for/.test(c),
          why: 'Before you can add to it, it must exist. Start with 0, before the loop.',
        };
      },
      r => {
        const a = r.n(2, 9);
        return {
          t: 'fix',
          q: 'The same name?',
          c: `Score = ${a}\nprint(score)`,
          sol: `score = ${a}\nprint(score)`,
          ok: (c, o) => o.trim() === `${a}` && /=/.test(c),
          why: 'Big and small letters count. Score and score are two names.',
        };
      },
      r => ({
        t: 'pick',
        q: 'print(hello) crashes. What did Python think?',
        a: ['hello is a name without a value', 'hello is a text', 'print is wrong'],
        why: 'Without quotes it is a name.',
      }),
    ],
  },
  strnum: {
    star: 'py.num',
    name: 'mixing text and numbers',
    why: '`"5"` is a text, 5 is a number. + glues texts and adds numbers, but will not do both. `int()` makes a number, an f-string makes a text.',
    g: [
      r => {
        const a = r.n(5, 50);
        return {
          t: 'fix',
          q: 'It crashes at the +.',
          c: `points = ${a}\nprint("Points: " + points)`,
          sol: `points = ${a}\nprint(f"Points: {points}")`,
          ok: (c, o) => o.trim() === `Points: ${a}` && /points\s*=/.test(c),
          why: 'An f-string, a comma, or str(points). All three are fine.',
        };
      },
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'fix',
          q: `It should show ${a + b}.`,
          c: `a = "${a}"\nprint(a + ${b})`,
          sol: `a = "${a}"\nprint(int(a) + ${b})`,
          ok: (c, o) => o.trim() === `${a + b}` && /\+/.test(c),
          why: 'a is a text, because of the quotes.',
        };
      },
      r => {
        const a = r.n(2, 4);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `print("${a}" * 3)`,
          a: `${a}`.repeat(3),
          why: 'A text times 3 is the text three times.',
        };
      },
    ],
  },
  cmpstr: {
    star: 'py.input',
    name: 'forgetting that input() gives text',
    why: 'Whatever somebody types arrives as text. `"9" > 5` makes no sense to Python. Put `int( )` around `input()` as soon as you want a number.',
    g: [
      r => {
        const a = r.n(20, 60);
        return {
          t: 'fix',
          q: `Somebody types ${a}. It should show big.`,
          c: 'n = input()\nif n > 10:\n    print("big")',
          say: [`${a}`],
          sol: 'n = int(input())\nif n > 10:\n    print("big")',
          ok: (c, o) => o.trim() === 'big' && /input/.test(c),
          why: 'int(input()) is a pair worth remembering.',
        };
      },
      r => {
        const a = r.n(2, 9);
        return {
          t: 'type',
          q: `Somebody types ${a}. What does this show?`,
          c: `n = input()\nprint(n == ${a})`,
          say: [`${a}`],
          a: 'False',
          why: `"${a}" is not the same as ${a}. No crash, just a quiet False. That is why it is so sneaky.`,
        };
      },
    ],
  },
  off: {
    star: 'py.list',
    name: 'one too far in a list',
    why: 'Counting starts at 0. A list of 3 has the numbers 0, 1, 2. So the last one is `len(x) - 1`, or simply `-1`.',
    g: [
      r => {
        const k = r.n(4, 8);
        return {
          t: 'type',
          q: 'A list has ' + k + ' things. What number has the last one?',
          c: `print(len([0] * ${k}) - 1)`,
          a: `${k - 1}`,
          why: 'Because the first one is 0.',
        };
      },
      r => {
        const l = r.some(PETS, 3);
        return {
          t: 'fix',
          q: 'It crashes in the last round.',
          c: `p = ["${l.join('", "')}"]\ni = 0\nwhile i <= len(p):\n    print(p[i])\n    i += 1`,
          sol: `p = ["${l.join('", "')}"]\ni = 0\nwhile i < len(p):\n    print(p[i])\n    i += 1`,
          ok: (c, o) => o.trim() === l.join('\n'),
          why: '< and not <=, because number 3 does not exist. for x in p: avoids the whole problem.',
        };
      },
    ],
  },
  key: {
    star: 'py.dict',
    name: 'asking a dictionary for something it does not have',
    why: '`d["x"]` crashes when `"x"` is not in there. Ask first with `"x" in d`, or use `d.get("x", 0)`.',
    g: [
      r => {
        const x = r.of(THINGS);
        return {
          t: 'fix',
          q: 'It should show 0 instead of crashing.',
          c: `bag = {"gold": 5}\nprint(bag["${x}"])`,
          sol: `bag = {"gold": 5}\nprint(bag.get("${x}", 0))`,
          ok: (c, o) => o.trim() === '0' && /bag/.test(c.split('\n').slice(1).join()),
          why: '.get asks politely, and says what to give when it is not there.',
        };
      },
      r => {
        const a = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `d = {"a": ${a}}\nprint(d.get("b", 1) + d.get("a", 1))`,
          a: `${a + 1}`,
          why: '"b" is not there, so it gives 1.',
        };
      },
    ],
  },
  none: {
    star: 'py.append',
    name: 'keeping what append or sort gives back',
    why: '`append`, `sort`, `remove` and `reverse` change the list itself, and give back nothing (`None`). Just call them.',
    g: [
      r => {
        const l = r.some([1, 2, 3, 4, 5, 6, 7], 3);
        return {
          t: 'fix',
          q: 'It shows None.',
          c: `n = [${l.join(', ')}]\nn = n.sort()\nprint(n)`,
          sol: `n = [${l.join(', ')}]\nn.sort()\nprint(n)`,
          ok: (c, o) => o.trim() === `[${[...l].sort((a, b) => a - b).join(', ')}]`,
          why: 'n.sort() sorts n. sorted(n) would give you a new list.',
        };
      },
      r => ({
        t: 'type',
        q: 'What does this show?',
        c: 'bag = []\nx = bag.append("map")\nprint(x)',
        a: 'None',
        why: 'The map is in the bag, but append gives nothing back.',
      }),
    ],
  },
  call: {
    star: 'py.def',
    name: 'calling a function the wrong way',
    why: '`def` says what it needs. When you call it, give exactly that many things, in the same order, and do not forget the ( ).',
    g: [
      r => {
        const a = r.n(2, 5),
          b = r.n(6, 9);
        return {
          t: 'fix',
          q: 'It needs two numbers.',
          c: `def area(w, h):\n    return w * h\n\nprint(area(${a}))`,
          sol: `def area(w, h):\n    return w * h\n\nprint(area(${a}, ${b}))`,
          ok: (c, o) => /^\d+$/.test(o.trim()) && /def area\(\s*\w+\s*,/.test(c),
          why: 'Two names in the def, two things in the call.',
        };
      },
      r => {
        const w = r.of(PETS);
        return {
          t: 'fix',
          q: 'It shows something strange instead of the word in capitals.',
          c: `print("${w}".upper)`,
          sol: `print("${w}".upper())`,
          ok: (c, o) => o.trim() === w.toUpperCase() && /upper/.test(c),
          why: 'Without ( ) you see the tool itself, not what it does.',
        };
      },
    ],
  },
  shadow: {
    star: 'py.var',
    name: 'using the name of a tool for your own value',
    why: '`print`, `list`, `input`, `str` and `max` are tools. `list = [1, 2]` takes the name away, and `list(...)` no longer works.',
    g: [
      r => {
        const l = r.some([3, 5, 8, 9], 3);
        return {
          t: 'fix',
          q: 'max is broken. Who did it?',
          c: `max = 0\nn = [${l.join(', ')}]\nprint(max(n))`,
          sol: `top = 0\nn = [${l.join(', ')}]\nprint(max(n))`,
          ok: (c, o) => o.trim() === `${Math.max(...l)}`,
          why: 'max = 0 took the name. Call yours something else.',
        };
      },
    ],
  },
  int: {
    star: 'py.try',
    name: 'int() of something that is not a number',
    why: '`int("cat")` and `int("")` crash. People type anything. `try` and `except ValueError` catch it.',
    g: [
      r => {
        const x = r.of(['cat', '', 'ten']);
        return {
          t: 'fix',
          q: 'It must not crash. Show 0 when it is not a number.',
          c: `x = "${x}"\nprint(int(x))`,
          sol: `x = "${x}"\ntry:\n    print(int(x))\nexcept ValueError:\n    print(0)`,
          ok: (c, o) => o.trim() === '0' && /except|isdigit|isnumeric/.test(c),
          why: 'The risky line goes into try.',
        };
      },
      r => ({
        t: 'pick',
        q: 'Which one crashes?',
        a: ['int("3.5")', 'int("35")', 'int(3.5)'],
        why: 'int() of a TEXT wants only digits. float("3.5") works.',
      }),
    ],
  },
  zero: {
    star: 'py.if',
    name: 'dividing by zero',
    why: 'Nobody can share something among 0 people. It often happens with an empty list, when `len()` is 0.',
    g: [
      r => ({
        t: 'fix',
        q: 'For an empty list it should show 0.',
        c: 'n = []\nprint(sum(n) / len(n))',
        sol: 'n = []\nif len(n) > 0:\n    print(sum(n) / len(n))\nelse:\n    print(0)',
        ok: (c, o) => o.trim() === '0' && /if|try/.test(c),
        why: 'Ask first. Shorter: if n: is only true when the list has something in it.',
      }),
    ],
  },
  forever: {
    star: 'py.while',
    name: 'loops that never end',
    why: 'Something inside the loop must change what `while` asks about. Check: which line makes the answer become no?',
    g: [
      r => {
        const a = r.n(2, 5);
        return {
          t: 'fix',
          q: `Say hey ${a} times. It never stops.`,
          c: `left = ${a}\nwhile left > 0:\n    print("hey")\nleft -= 1`,
          sol: `left = ${a}\nwhile left > 0:\n    print("hey")\n    left -= 1`,
          ok: (c, o) => o.trim() === Array(a).fill('hey').join('\n') && /while/.test(c),
          why: 'left -= 1 stood outside the loop, so it was never reached.',
        };
      },
      r => ({
        t: 'pick',
        q: 'x = 1, while x != 10: x += 2. Does it end?',
        a: ['no, x is 1, 3, 5 ... and never 10', 'yes, after 5 rounds', 'yes, at once'],
        why: 'It jumps from 9 to 11. while x < 10 would be safe.',
      }),
    ],
  },
  attr: {
    star: 'py.list',
    name: 'asking for something the thing cannot do',
    why: 'A list can `.append`, a text can `.upper`, and not the other way round. `print(type(x))` tells you what x really is.',
    g: [
      r => {
        const l = r.some(PETS, 2);
        return {
          t: 'fix',
          q: 'A list has no .add',
          c: `p = ["${l[0]}"]\np.add("${l[1]}")\nprint(p)`,
          sol: `p = ["${l[0]}"]\np.append("${l[1]}")\nprint(p)`,
          ok: (c, o) => o.trim() === `['${l[0]}', '${l[1]}']`,
          why: 'Lists use append.',
        };
      },
      r => ({
        t: 'pick',
        q: 'Which one works?',
        a: ['"hi".upper()', '["hi"].upper()', '5.upper()'],
        why: 'Only a text has capitals.',
      }),
    ],
  },
  module: {
    star: 'py.import',
    name: 'forgetting import, or a tool that is not there',
    why: '`random`, `time` and `math` are on your Mac, but you must bring them in first. And never name your own file `random.py`.',
    g: [
      r => ({
        t: 'fix',
        q: 'It does not know math.',
        c: 'print(math.sqrt(81))',
        sol: 'import math\nprint(math.sqrt(81))',
        ok: (c, o) => o.trim() === '9.0',
        why: 'import goes at the top.',
      }),
    ],
  },
  // ---- HTML
  close: {
    star: 'html.tag',
    name: 'tags that are never closed',
    why: 'The browser guesses where it should end, and often guesses wrong. Write both tags first, then fill in the middle.',
    g: [
      r => ({
        t: 'fix',
        q: 'The text turned into a giant title too.',
        c: '<h1>Welcome\n<p>Nice to see you</p>',
        sol: '<h1>Welcome</h1>\n<p>Nice to see you</p>',
        ok: c => /<h1>\s*Welcome\s*<\/h1>/i.test(c) && /<p>[^<]+<\/p>/i.test(c),
        why: '</h1> was missing.',
      }),
      r => ({
        t: 'fix',
        q: 'One tag is closed wrong.',
        c: '<ul>\n  <li>One<li>\n  <li>Two</li>\n</ul>',
        sol: '<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>',
        ok: c => (c.match(/<li>[^<]+<\/li>/gi) || []).length === 2,
        why: 'The / makes it a closing tag.',
      }),
    ],
  },
  attrq: {
    star: 'html.a',
    name: 'a quote missing inside a tag',
    why: '`href="..."` needs both quotes. If one is missing, the browser swallows everything up to the next one.',
    g: [
      r => ({
        t: 'fix',
        q: 'The link and the text after it are gone.',
        c: '<a href="https://python.org>Python</a> is fun',
        sol: '<a href="https://python.org">Python</a> is fun',
        ok: c => /href="https:\/\/python\.org\/?">/.test(c),
        why: 'The quote before > was missing.',
      }),
    ],
  },
  // ---- CSS
  semi: {
    star: 'css.rule',
    name: 'a forgotten ; in CSS',
    why: 'The `;` ends each line. Without it the browser reads this line and the next one as one, and throws both away.',
    g: [
      r => {
        const n = r.n(10, 40);
        return {
          t: 'fix',
          q: 'Two lines do not work, but only one mistake.',
          c: `h1 {\n  color: red\n  padding: ${n}px;\n}`,
          html: '<h1>Hi</h1>',
          sol: `h1 {\n  color: red;\n  padding: ${n}px;\n}`,
          ok: c => /red\s*;[\s\S]*padding/.test(c),
          why: 'Look at the line ABOVE the one that does not work.',
        };
      },
    ],
  },
  unit: {
    star: 'css.font',
    name: 'a size without px',
    why: 'CSS wants to know: 20 what? Only 0 needs no unit.',
    g: [
      r => {
        const n = r.n(10, 60);
        return {
          t: 'fix',
          q: 'No space appears.',
          c: `div { padding: ${n}; }`,
          html: '<div>Box</div>',
          sol: `div { padding: ${n}px; }`,
          ok: c => /padding\s*:\s*\d+(px|em|rem|%)/.test(c),
          why: 'px right after the number.',
        };
      },
    ],
  },
  prop: {
    star: 'css.rule',
    name: 'a CSS word that does not exist',
    why: 'CSS says nothing when it does not know a word. It is always `color`, never colour, and always with a `-` between words.',
    g: [
      r => ({
        t: 'fix',
        q: 'Nothing happens, and nobody complains.',
        c: 'p { colour: red; font size: 30px; }',
        html: '<p>Hi</p>',
        sol: 'p { color: red; font-size: 30px; }',
        ok: c => /[^-]color\s*:\s*red/.test(c) && /font-size\s*:\s*30px/.test(c),
        why: 'color without u, font-size with a -.',
      }),
      r => ({
        t: 'pick',
        q: 'Which one works?',
        a: ['text-align: center;', 'align-text: center;', 'text_align: center;'],
        why: 'Words are joined with -.',
      }),
    ],
  },
  brace: {
    star: 'css.rule',
    name: 'a { without its }',
    why: 'Until the `}` comes, everything that follows still belongs to this rule, so all the rest of your CSS dies.',
    g: [
      r => ({
        t: 'fix',
        q: 'The p is not blue.',
        c: 'h1 {\n  color: red;\n\np {\n  color: blue;\n}',
        html: '<h1>Red</h1><p>Blue</p>',
        sol: 'h1 {\n  color: red;\n}\n\np {\n  color: blue;\n}',
        ok: c => /h1\s*\{[^{}]*\}\s*p\s*\{[^{}]*\}/.test(c),
        why: 'Close the first rule before the next one starts.',
      }),
    ],
  },
  nodot: {
    star: 'css.dotclass',
    name: 'the . or # in front is missing',
    why: '`card` means the tag `<card>`. `.card` means `class="card"`. `#card` means `id="card"`. No sign, no match, no complaint.',
    g: [
      r => {
        const w = r.of(['menu', 'coin', 'level']);
        return {
          t: 'fix',
          q: `It is for class="${w}".`,
          c: `${w} { color: gold; }`,
          html: `<p class="${w}">Me</p>`,
          sol: `.${w} { color: gold; }`,
          ok: c => new RegExp(`\\.${w}\\s*\\{`).test(c),
          why: 'A class gets a dot.',
        };
      },
      r => ({
        t: 'pick',
        q: 'How do you reach <p id="boss">?',
        a: ['#boss', '.boss', 'boss'],
        why: '# for id, . for class.',
      }),
    ],
  },
  // ---- JavaScript
  jsname: {
    star: 'js.let',
    name: 'a name JavaScript does not know',
    why: 'It must be made with `let` or `const` first, above this line, and spelled the same way.',
    g: [
      r => ({
        t: 'fix',
        q: 'It does not know score.',
        c: 'console.log(score);\nlet score = 5;',
        sol: 'let score = 5;\nconsole.log(score);',
        ok: (c, o) => o.trim() === '5',
        why: 'First make it, then use it.',
      }),
    ],
  },
  jsconst: {
    star: 'js.let',
    name: 'changing a const',
    why: '`const` means: never again. Scores, lives and counters need `let`.',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'fix',
          q: 'The score cannot go up.',
          c: `const score = ${a};\nscore++;\nconsole.log(score);`,
          sol: `let score = ${a};\nscore++;\nconsole.log(score);`,
          ok: (c, o) => o.trim() === `${a + 1}`,
          why: 'Will it change? Then let.',
        };
      },
    ],
  },
  jsnull: {
    star: 'js.find',
    name: 'looking for something that is not on the page',
    why: '`querySelector` gives `null` when it finds nothing, and `null` can do nothing. Is the `#` there? Is the id the same in the HTML? Does the script come after it?',
    g: [
      r => {
        const w = r.of(['go', 'win', 'coin']);
        return {
          t: 'fix',
          q: 'null is not an object. Why?',
          c: `const b = document.querySelector("#Go${w}");\nconsole.log(b.textContent);`,
          html: `<b id="${w}">ok</b>`,
          sol: `const b = document.querySelector("#${w}");\nconsole.log(b.textContent);`,
          ok: (c, o) => o.trim() === 'ok',
          hintHtml: true,
          why: 'The id in the HTML and in JavaScript must be exactly the same.',
        };
      },
    ],
  },
  jseq: {
    star: 'js.jif',
    name: '= instead of === in JavaScript',
    why: '`if (x = 5)` does not ask. It puts 5 into x and says yes. No error at all, just a wrong game.',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'fix',
          q: 'It always says win. It should only when lives is 0.',
          c: `let lives = ${a};\nif (lives = 1) {\n  console.log("win");\n}\nconsole.log(lives);`,
          sol: `let lives = ${a};\nif (lives === 1) {\n  console.log("win");\n}\nconsole.log(lives);`,
          ok: (c, o) => o.trim() === `${a}`,
          why: 'Three of them: ===.',
        };
      },
    ],
  },
  jscall: {
    star: 'js.click',
    name: 'calling instead of handing over a function',
    why: '`"click", hi` hands it over for later. `"click", hi()` runs it now, and hands over what came back: nothing.',
    g: [r => TEACH['js.click'].g[1](r)],
  },
  jsyntax: {
    star: 'js.func',
    name: 'brackets that do not match in JavaScript',
    why: 'Each `{` and `(` needs its partner. An `addEventListener` ends with `});` because you close the function and then the bracket.',
    g: [
      r => ({
        t: 'fix',
        q: 'The end is not complete.',
        c: 'setTimeout(() => {\n  console.log("go");\n}, 10',
        wait: 120,
        sol: 'setTimeout(() => {\n  console.log("go");\n}, 10);',
        ok: (c, o) => o.trim() === 'go',
        why: '} closes the function, ) closes setTimeout.',
      }),
      r => ({
        t: 'fix',
        q: 'One is missing.',
        c: 'if (3 > 2) {\n  console.log("yes");\n',
        sol: 'if (3 > 2) {\n  console.log("yes");\n}',
        ok: (c, o) => o.trim() === 'yes',
        why: 'Every { needs its }.',
      }),
    ],
  },
  jsforever: {
    star: 'js.jfor',
    name: 'JavaScript loops that never end',
    why: 'An endless loop freezes the whole page. Check which line changes the thing that is asked.',
    g: [
      r => ({
        t: 'pick',
        q: 'Which one ends?',
        a: ['for (let i = 0; i < 5; i++)', 'for (let i = 0; i < 5; i--)', 'while (true)'],
        why: 'i++ goes up, so i < 5 becomes false. i-- goes the wrong way.',
      }),
    ],
  },
};
// typing mistakes are not about knowing: they are counted, but almost never held against you
TRAPS.typo = {
  star: 'py.var',
  name: 'typing mistakes in names',
  why: 'It happens to everybody. Type two letters, wait for the list, and press Tab: then it is always right.',
  g: [TRAPS.name.g[1]],
};

/** What Python said, in normal words. line: the line it is about */
function pyError(text, code) {
  const T = text.trim().split('\n'),
    last = T.filter(x => /^[\w.]*(Error|Exception|Interrupt|Exit|Iteration|Warning)\b/.test(x)).pop() || T.pop() || '';
  let no = 0;
  for (const x of text.matchAll(/File "([^"]+)", line (\d+)/g)) if (!/\/lib\/|<frozen|film\.py/.test(x[1])) no = +x[2];
  const L = code.split('\n'),
    l = L[no - 1] || '',
    up = L[no - 2] || '',
    s = l.trim();
  let m;
  const is = (k, head, more, line) => ({
    kind: k,
    head,
    more: more || TRAPS[k]?.why || '',
    line: line || no,
    raw: last,
    typo: k === 'typo',
  });
  const count = (t, a, b) => t.split(a).length - t.split(b).length,
    noText = t => t.replace(/("""|''')[\s\S]*?\1|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""').replace(/#.*/g, '');
  if (/SyntaxError|IndentationError|TabError/.test(last)) {
    const head = /^(if|elif|else|for|while|def|class|try|except|with|finally)\b/;
    if (/unterminated|EOL while|unterminated triple/.test(last)) return is('quote', 'A text is never closed.');
    if (/IndentationError: (expected|unexpected|unindent)|TabError/.test(last))
      return is(
        'indent',
        /expected an/.test(last)
          ? 'This line should be moved to the right.'
          : 'The spaces in front of this line do not fit.',
      );
    if (/was never closed|unexpected EOF|EOF while/.test(last)) {
      const i = L.findIndex((x, j) => {
        const t = noText(L.slice(0, j + 1).join('\n'));
        return count(t, '(', ')') > 0 && count(noText(L.slice(j + 1).join('\n')), '(', ')') <= 0;
      });
      return is(
        'bracket',
        'A bracket was opened and never closed.',
        '',
        /was never closed/.test(last) ? no : i + 1 || no,
      );
    }
    if (/unmatched|does not match/.test(last)) return is('bracket', 'A bracket has no partner.');
    if ((/^(if|elif|while)\b/.test(s) && /[^=!<>]=[^=]/.test(noText(s))) || /Maybe you meant '=='/.test(last))
      return is('eq', 'One = is too few here.');
    if (head.test(s) && !/:\s*(#.*)?$/.test(s) && !/:/.test(noText(s).replace(/\[[^\]]*\]|\{[^}]*\}/g, '')))
      return is('colon', 'A : is missing at the end of this line.');
    if (head.test(up.trim()) && !/:/.test(noText(up)))
      return is('colon', 'A : is missing at the end of the line above.', '', no - 1);
    if (no > 1 && (count(noText(up), '(', ')') > 0 || count(noText(up), '[', ']') > 0))
      return is('bracket', 'The line above is not closed yet.', '', no - 1);
    if (count(noText(s), '(', ')') || count(noText(s), '[', ']'))
      return is('bracket', 'The brackets in this line do not match.');
    if ((s.match(/"/g) || []).length % 2 || (s.match(/'/g) || []).length % 2)
      return is('quote', 'The quotes in this line do not match.');
    return {
      kind: '',
      head: 'Python cannot read this line.',
      more: 'Look for a missing comma, bracket or quote, here or at the end of the line above.',
      line: no,
      raw: last,
    };
  }
  if ((m = /NameError: name '(\w+)' is not defined/.exec(last))) {
    const n = near(
      m[1],
      code
        .split('\n')
        .filter((x, i) => i !== no - 1)
        .join('\n'),
    );
    if (['random', 'math', 'time', 'os', 'sys', 'turtle', 'json', 'datetime'].includes(m[1]))
      return is('module', `${m[1]} was not brought in.`, `Write import ${m[1]} at the top.`);
    if (n)
      return is(
        n.toLowerCase() === m[1].toLowerCase() ? 'name' : 'typo',
        `Python does not know ${m[1]}.`,
        `You do have ${n}. ${n.toLowerCase() === m[1].toLowerCase() ? 'Big and small letters count.' : 'A typing mistake?'}`,
      );
    if (new RegExp(`^\\s*${m[1]}\\s*[+\\-*/]?=`, 'm').test(L.slice(no - 1).join('\n')))
      return is(
        'name',
        `${m[1]} has no value yet at this line.`,
        'It gets one, but too late or only by adding to it. Give it a value before.',
      );
    return is(
      'name',
      `Python does not know ${m[1]}.`,
      `Is it a text? Then it needs quotes: "${m[1]}". Is it a name? Then it needs a value before this line.`,
    );
  }
  if (/UnboundLocalError|cannot access local/.test(last))
    return is(
      'name',
      'Inside a function, this name has no value yet.',
      'A function has its own names. Give the value in the brackets, and return the new one.',
    );
  if (/concatenate str|unsupported operand type.*('str'|'int')|must be str, not/.test(last))
    return is('strnum', 'A text and a number do not mix here.');
  if (/not supported between.*str/.test(last)) return is('cmpstr', 'You compare a text with a number.');
  if (/'NoneType'/.test(last))
    return is(
      'none',
      'There is nothing in there (None).',
      /append|sort|remove|reverse/.test(code) ? '' : 'A function without return gives back None.',
    );
  if (/object is not callable/.test(last))
    return is('shadow', 'This is a value, not a tool. It cannot be called with ( ).');
  if (/missing \d+ required|takes \d+ positional|takes from|unexpected keyword/.test(last))
    return is('call', 'The number of things in the brackets does not fit.');
  if ((m = /invalid literal for int\(\).*?: (.*)/.exec(last) || /could not convert string to float: (.*)/.exec(last)))
    return is('int', `No number can be made of ${m[1]}.`);
  if (/IndexError/.test(last)) return is('off', 'There is nothing at that place.');
  if ((m = /KeyError: (.*)/.exec(last))) return is('key', `The dictionary has no ${m[1]}.`);
  if (/ZeroDivisionError/.test(last)) return is('zero', 'You divide by 0.');
  if (
    (m = /'(\w+)' object has no attribute '(\w+)'/.exec(last) || /module '(\w+)' has no attribute '(\w+)'/.exec(last))
  ) {
    const n = near(
      m[2],
      'append remove insert sort reverse upper lower strip split join replace format index count keys values items get pop randint choice shuffle sample sleep time sqrt ' +
        code,
    );
    return is(
      n && n !== m[2] ? 'typo' : 'attr',
      `A ${{ str: 'text', int: 'number', float: 'number', list: 'list', dict: 'dictionary' }[m[1]] || m[1]} has no .${m[2]}`,
      n && n !== m[2] ? `Do you mean .${n}?` : '',
    );
  }
  if ((m = /No module named '([\w.]+)'/.exec(last)))
    return is(
      'module',
      `The tool ${m[1]} is not on this Mac.`,
      'A typing mistake? Otherwise it must be fetched first.',
    );
  if ((m = /FileNotFoundError.*'(.*)'/.exec(last)))
    return {
      kind: '',
      head: `There is no file called ${m[1]} here.`,
      more: 'It must be in the same folder as your program, and be spelled the same.',
      line: no,
      raw: last,
    };
  if (/RecursionError/.test(last))
    return {
      kind: 'forever',
      head: 'A function calls itself forever.',
      more: 'It needs an if that ends it.',
      line: no,
      raw: last,
    };
  if (/KeyboardInterrupt/.test(last)) return null;
  if (/EOFError/.test(last))
    return {
      kind: '',
      head: 'It waited for an answer and got none.',
      more: 'Type it in the line under the console.',
      line: no,
      raw: last,
    };
  return no || /Error/.test(last)
    ? { kind: '', head: 'Something went wrong here.', more: last, line: no, raw: last }
    : null;
}

const TAGS_ = [
    'html',
    'head',
    'body',
    'title',
    'style',
    'script',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'a',
    'ul',
    'ol',
    'li',
    'button',
    'div',
    'span',
    'b',
    'i',
    'u',
    'strong',
    'em',
    'section',
    'header',
    'footer',
    'main',
    'nav',
    'article',
    'table',
    'tr',
    'td',
    'th',
    'form',
    'label',
    'select',
    'option',
    'textarea',
    'canvas',
    'video',
    'audio',
    'small',
    'code',
    'pre',
    'svg',
  ],
  NOEND = [
    'img',
    'br',
    'hr',
    'input',
    'meta',
    'link',
    'source',
    'area',
    'base',
    'col',
    'embed',
    'track',
    'wbr',
    '!doctype',
    'path',
    'circle',
    'rect',
    'line',
  ];
const PROPS = [
  'color',
  'background',
  'background-color',
  'background-image',
  'background-size',
  'background-position',
  'background-repeat',
  'background-clip',
  'font',
  'font-size',
  'font-family',
  'font-weight',
  'font-style',
  'font-variant',
  'text-align',
  'text-decoration',
  'text-transform',
  'text-shadow',
  'text-overflow',
  'text-indent',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-color',
  'border-width',
  'border-style',
  'border-radius',
  'border-collapse',
  'width',
  'height',
  'max-width',
  'min-width',
  'max-height',
  'min-height',
  'display',
  'flex',
  'flex-direction',
  'flex-wrap',
  'flex-grow',
  'flex-shrink',
  'flex-basis',
  'flex-flow',
  'order',
  'gap',
  'row-gap',
  'column-gap',
  'justify-content',
  'justify-items',
  'justify-self',
  'align-items',
  'align-content',
  'align-self',
  'place-items',
  'place-content',
  'grid',
  'grid-template-columns',
  'grid-template-rows',
  'grid-template-areas',
  'grid-column',
  'grid-row',
  'grid-area',
  'grid-gap',
  'grid-auto-flow',
  'grid-auto-rows',
  'grid-auto-columns',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'inset',
  'z-index',
  'float',
  'clear',
  'overflow',
  'overflow-x',
  'overflow-y',
  'opacity',
  'visibility',
  'cursor',
  'transition',
  'transition-duration',
  'transition-property',
  'transition-delay',
  'transition-timing-function',
  'transform',
  'transform-origin',
  'animation',
  'animation-name',
  'animation-duration',
  'animation-delay',
  'animation-iteration-count',
  'animation-direction',
  'animation-timing-function',
  'animation-fill-mode',
  'animation-play-state',
  'box-shadow',
  'box-sizing',
  'line-height',
  'letter-spacing',
  'word-spacing',
  'white-space',
  'word-break',
  'overflow-wrap',
  'word-wrap',
  'list-style',
  'list-style-type',
  'outline',
  'outline-offset',
  'object-fit',
  'object-position',
  'filter',
  'backdrop-filter',
  'mix-blend-mode',
  'clip-path',
  'mask',
  'content',
  'user-select',
  'pointer-events',
  'resize',
  'scroll-behavior',
  'accent-color',
  'caret-color',
  'aspect-ratio',
  'vertical-align',
  'direction',
  'perspective',
  'will-change',
  'appearance',
  'image-rendering',
  'columns',
  'column-count',
  'fill',
  'stroke',
  'stroke-width',
  'isolation',
  'touch-action',
  'scale',
  'rotate',
  'translate',
  'all',
  'quotes',
  'counter-reset',
  'counter-increment',
  'tab-size',
  'hyphens',
  'scroll-snap-type',
  'scroll-snap-align',
  'scroll-margin',
  'scroll-padding',
  'src',
  'font-display',
  'inset-inline',
  'margin-inline',
  'margin-block',
  'padding-inline',
  'padding-block',
  'text-wrap',
  '-webkit-text-fill-color',
  '-webkit-background-clip',
  '-webkit-text-stroke',
];
const lineAt = (c, i) => c.slice(0, i).split('\n').length;
/** HTML and CSS never complain. So this does it for them */
function webErrors(html, css, js, where) {
  const o = [],
    say = (kind, head, line, more, file) =>
      o.push({ kind, head, more: more || TRAPS[kind].why, line, file, typo: kind === 'typo' });
  where = where || {};
  if (html) {
    const h = html
        .replace(/<!--[\s\S]*?-->/g, x => x.replace(/[^\n]/g, ' '))
        .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (a, b, c, d, e) => b + d.replace(/[^\n]/g, ' ') + e),
      S = [];
    let m;
    const re = /<(\/?)([a-z!][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
    const q = /<[a-z][\w-]*\s[^<>]*?=\s*"[^"<>]*>|<[a-z][\w-]*\s[^<>]*?=\s*'[^'<>]*>/i.exec(h);
    if (q && (q[0].match(/"/g) || []).length % 2) say('attrq', 'A quote is missing in this tag.', lineAt(h, q.index));
    else {
      while ((m = re.exec(h))) {
        const t = m[2].toLowerCase();
        if (NOEND.includes(t) || /\/\s*$/.test(m[3])) continue;
        if (!m[1]) S.push([t, m.index]);
        else {
          const i = S.map(x => x[0]).lastIndexOf(t);
          if (i < 0) {
            say('close', `</${t}> closes something that was never opened.`, lineAt(h, m.index));
            break;
          }
          const left = S.splice(i)
            .slice(1)
            .filter(x => !['li', 'p', 'td', 'tr', 'th', 'option'].includes(x[0]));
          if (left.length) {
            say('close', `<${left[0][0]}> is never closed.`, lineAt(h, left[0][1]));
            break;
          }
        }
      }
      if (!o.length) {
        const x = S.find(x => !['html', 'body', 'head'].includes(x[0]));
        if (x) say('close', `<${x[0]}> is never closed.`, lineAt(h, x[1]));
      }
    }
  }
  for (const [c, off, file] of css || []) {
    const k = c.replace(/\/\*[\s\S]*?\*\//g, x => x.replace(/[^\n]/g, ' '));
    let d = 0,
      bad = -1,
      st = [];
    for (let i = 0; i < k.length; i++) {
      if (k[i] === '{') {
        // a rule inside a rule is fine in @media, and when it starts with & . # : > (modern nesting)
        const inner = /[^{};]*$/.exec(k.slice(0, i))[0].trim();
        if (st.length && !/^[&.#:>+~[*@]/.test(inner) && !/@[\w-]+[^{};]*$/.test(k.slice(0, st[0]))) {
          bad = st[0];
          break;
        }
        st.push(i);
      } else if (k[i] === '}') st.pop();
    }
    if (bad < 0 && st.length) bad = st[0];
    if (bad >= 0) {
      say('brace', 'This { never gets its }.', off + lineAt(k, bad) - 1, '', file);
      continue;
    }
    for (const r of k.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      const sel = r[1].trim(),
        at = r.index + r[1].length + 1;
      if (/^(from|to|\d+%)/.test(sel) && !/[a-z]{3}/.test(sel.replace(/from|to/g, ''))) continue;
      let i = at;
      for (const p of r[2].split(';')) {
        const x = /^\s*([\w-]+(?: [\w-]+)?)\s*:\s*([\s\S]*)$/.exec(p),
          l = off + lineAt(k, i + (p.length - p.trimStart().length)) - 1;
        i += p.length + 1;
        if (!x) continue;
        const n = x[1].toLowerCase(),
          v = x[2].trim();
        if (/\n\s*[\w-]+\s*:/.test(v)) {
          say('semi', 'A ; is missing at the end of this line.', l, '', file);
          continue;
        }
        if (!n.startsWith('--') && !n.startsWith('-') && !PROPS.includes(n)) {
          const g = near2(n.replace(/ /g, '-'), PROPS);
          say('prop', `CSS does not know ${n}.`, l, g ? `Do you mean ${g}?` : '', file);
          continue;
        }
        if (
          /^(font-size|padding|margin|width|height|border-radius|gap|top|left|right|bottom|max-width|min-width|letter-spacing)/.test(
            n,
          ) &&
          /^-?\d*\.?\d+$/.test(v) &&
          +v !== 0
        )
          say('unit', `${v} what? The unit is missing.`, l, `Write ${v}px.`, file);
      }
      const w = /^([a-z][\w-]*)$/i.exec(sel);
      if (w && where.doc && !TAGS_.includes(w[1].toLowerCase()) && !NOEND.includes(w[1].toLowerCase())) {
        const e = where.doc;
        let k2 = '';
        try {
          k2 = e.querySelector('.' + w[1]) ? '.' : e.querySelector('#' + w[1]) ? '#' : '';
        } catch (x) {}
        if (k2)
          say('nodot', `${w[1]} needs a ${k2} in front.`, off + lineAt(k, r.index + r[1].search(/\S/)) - 1, '', file);
      }
    }
  }
  for (const [c, off, file] of js || []) {
    const k = c.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, x => x.replace(/[^\n]/g, ' '));
    let m = /\bif\s*\(\s*[\w.]+\s*=\s*[^=]/.exec(k);
    if (m) say('jseq', 'One = does not ask, it puts in.', off + lineAt(k, m.index) - 1, '', file);
    if ((m = /addEventListener\s*\(\s*["'`]\w+["'`]\s*,\s*\w+\(\s*\)\s*\)/.exec(k)))
      say(
        'jscall',
        'This runs right now, not on a click.',
        off + lineAt(k, m.index) - 1,
        'Leave out the ( ) after its name.',
        file,
      );
  }
  return o;
}
function near2(w, L) {
  let b = '',
    d = 3;
  for (const x of L) {
    const k = dist(w, x);
    if (k < d) {
      d = k;
      b = x;
    }
  }
  return (
    b ||
    {
      colour: 'color',
      'text-size': 'font-size',
      'text-color': 'color',
      'font-color': 'color',
      align: 'text-align',
      'corner-radius': 'border-radius',
    }[w] ||
    ''
  );
}
/** What the browser said about JavaScript */
function jsError(t, line, code, file) {
  let m;
  const is = (k, head, more) => ({
    kind: k,
    head,
    more: more || TRAPS[k]?.why || '',
    line,
    file,
    raw: t,
    typo: k === 'typo',
  });
  if (/never ends/.test(t)) return is('jsforever', 'This loop never ends, so I stopped it.');
  if ((m = /Can't find variable: (\w+)/.exec(t) || /(\w+) is not defined/.exec(t))) {
    const n = near(m[1], code);
    if (m[1] === 'print') return is('jsname', 'print is Python.', 'Here it is called console.log.');
    return is(
      n && n.toLowerCase() !== m[1].toLowerCase() ? 'typo' : 'jsname',
      `JavaScript does not know ${m[1]}.`,
      n ? `You do have ${n}.` : '',
    );
  }
  if (/Cannot access '(\w+)' before|before initialization/.test(t))
    return is('jsname', 'It is used before it is made.');
  if (/constant variable|Assignment to const|readonly/.test(t)) return is('jsconst', 'A const can never change.');
  if (/null|undefined is not an object|of undefined/.test(t))
    return is('jsnull', 'It looked for something and found nothing.');
  if (/duplicate|already been declared/i.test(t))
    return is('jsname', 'This name was already made.', 'let and const only the first time. After that, just the name.');
  if (/is not a function/.test(t)) {
    m = /([\w.]+) is not a function/.exec(t);
    const w = m && m[1].split('.').pop(),
      n =
        w &&
        near(
          w,
          'addEventListener querySelector querySelectorAll getElementById push pop includes join split forEach map filter toUpperCase toLowerCase setInterval setTimeout appendChild createElement remove',
        );
    return is(
      n && n !== w ? 'typo' : 'attr',
      `${m ? m[1] : 'This'} is not something you can call.`,
      n && n !== w ? `Do you mean ${n}?` : 'Spelled right? Big and small letters count.',
    );
  }
  if (/SyntaxError|Unexpected|Expected|Invalid/.test(t)) return is('jsyntax', 'JavaScript cannot read this.');
  return { kind: '', head: 'JavaScript stopped here.', more: t.replace(/^\w*Error: /, ''), line, file, raw: t };
}
if (typeof module !== 'undefined') module.exports = { TRAPS, pyError, webErrors, jsError, PROPS };
