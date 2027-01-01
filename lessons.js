// The lessons. Each idea: why it exists, how it works, what goes wrong; an example that runs; and exercises that are new every time.
// type: say what it shows. pick: choose. fix: repair it. write: do it yourself. ok(code, out) decides, after really running it.
const PEOPLE = ['Mia', 'Leo', 'Zoe', 'Sam', 'Ivy', 'Max', 'Noor', 'Finn'],
  THINGS = ['sword', 'map', 'rope', 'torch', 'shield', 'key', 'potion', 'coin'],
  PETS = ['cat', 'dog', 'owl', 'fox', 'frog', 'bear'];
const R = (rnd = Math.random) => ({
  n: (a, b) => a + Math.floor(rnd() * (b - a + 1)),
  of: l => l[Math.floor(rnd() * l.length)],
  some: (l, k) => {
    const o = [...l];
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [o[i], o[j]] = [o[j], o[i]];
    }
    return o.slice(0, k);
  },
});
const has =
    (...x) =>
    c =>
      x.every(r => r.test(c)),
  lines = o =>
    o
      .trim()
      .split('\n')
      .map(x => x.trim());
const TEACH = {
  // ---------------------------------------------------------------- Python
  'py.print': {
    t: [
      'A program works in silence. `print` is how it talks to you.',
      'Whatever is between the brackets gets shown. Text needs quotes, numbers do not. With commas you can show many things at once.',
      'No quotes around a text? Python thinks it is a name, and looks for a value that is not there.',
    ],
    demo: 'print("Level", 3)\nprint("2 + 3 is", 2 + 3)',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `print("${a} + ${b}")`,
          a: `${a} + ${b}`,
          why: 'It is in quotes, so it is a text. Python does not calculate inside a text.',
        };
      },
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'type',
          q: 'And this one?',
          c: `print(${a} + ${b})`,
          a: `${a + b}`,
          why: 'No quotes: now it is a sum.',
        };
      },
      r => {
        const w = r.of(['Ready', 'Danger', 'Hello']);
        return {
          t: 'fix',
          q: `It should show the word ${w}. It crashes.`,
          c: `print(${w})`,
          sol: `print("${w}")`,
          ok: (c, o) => o.trim() === w,
          why: 'A text needs quotes on both sides.',
        };
      },
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'write',
          q: `Show two lines: first Player, then ${n}.`,
          c: '',
          sol: `print("Player")\nprint("${n}")`,
          ok: (c, o) => {
            const l = lines(o);
            return l.length === 2 && /player/i.test(l[0]) && l[1].toLowerCase() === n.toLowerCase();
          },
          why: 'Each print starts a new line.',
        };
      },
    ],
  },
  'py.var': {
    t: [
      'You want to use a value again later, or change it. So you give it a name.',
      '`score = 10` means: put 10 into score. The right side is worked out first, then it goes into the name on the left.',
      '= is not "equal". That is why `score = score + 1` makes sense: take the old score, add 1, put it back.',
    ],
    demo: 'score = 10\nscore = score + 5\nprint(score)',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `a = ${a}\nb = a\na = ${a + b}\nprint(b)`,
          a: `${a}`,
          why: 'b got the value that a had at that moment. Later changes to a do not touch b.',
        };
      },
      r => {
        const a = r.n(5, 20),
          b = r.n(2, 5);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `lives = ${a}\nlives -= ${b}\nlives -= ${b}\nprint(lives)`,
          a: `${a - 2 * b}`,
          why: `-= takes away and keeps the result. Two times ${b} less.`,
        };
      },
      r => {
        const a = r.n(10, 50);
        return {
          t: 'write',
          q: `Put ${a} into a name called score. Then double it, and show it.`,
          c: '',
          sol: `score = ${a}\nscore = score * 2\nprint(score)`,
          ok: (c, o) => o.trim() === `${a * 2}` && /score\s*=/.test(c),
          why: 'score *= 2 is the short way.',
        };
      },
    ],
  },
  'py.fstring': {
    t: [
      'You often want a value in the middle of a sentence. Gluing with + and `str()` gets messy.',
      'Put an f before the quotes. Now everything between `{ }` is worked out and put in its place.',
      'Forget the f, and people really see the `{ }`.',
    ],
    demo: 'name = "Mia"\nlives = 3\nprint(f"{name} has {lives} lives, soon {lives - 1}")',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `x = ${a}\nprint(f"{x * ${b}} points")`,
          a: `${a * b} points`,
          why: 'Inside { } you can calculate.',
        };
      },
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'fix',
          q: 'It shows {name} instead of the name.',
          c: `name = "${n}"\nprint("Hi {name}!")`,
          sol: `name = "${n}"\nprint(f"Hi {name}!")`,
          ok: (c, o) => o.trim() === `Hi ${n}!` && /\{name\}/.test(c),
          why: 'The f before the quotes wakes up the { }.',
        };
      },
      r => {
        const p = r.of(PETS),
          a = r.n(2, 9);
        return {
          t: 'write',
          q: `Use pet and age to show exactly: My ${p} is ${a}`,
          c: `pet = "${p}"\nage = ${a}\n`,
          sol: `pet = "${p}"\nage = ${a}\nprint(f"My {pet} is {age}")`,
          ok: (c, o) => o.trim() === `My ${p} is ${a}` && /f["'].*\{pet\}.*\{age\}/.test(c),
          why: 'f, quotes, and the names in { }.',
        };
      },
    ],
  },
  'py.input': {
    t: [
      'Your program can ask something, and wait.',
      '`name = input("Your name? ")` shows the question, waits for Enter, and puts the answer into name.',
      'It is ALWAYS text. If somebody types 5, you get `"5"`, and `"5" + "5"` is `"55"`.',
    ],
    demo: 'name = "Leo"   # pretend that input() gave this\nprint(f"Welcome, {name}!")',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'type',
          q: `Somebody types ${a}. What does this show?`,
          c: `x = input()\nprint(x + x)`,
          say: [`${a}`],
          a: `${a}${a}`,
          why: 'x is a text. Text + text is glued together.',
        };
      },
      r => ({
        t: 'write',
        q: 'Ask for a colour, then show: I like (the colour) too',
        c: '',
        say: ['blue'],
        sol: 'c = input("Colour? ")\nprint(f"I like {c} too")',
        ok: (c, o) => /input\s*\(/.test(c) && /I like blue too\s*$/.test(o),
        why: 'First keep the answer under a name, then use it.',
      }),
    ],
  },
  'py.num': {
    t: [
      '`input()` gives text, and text cannot count. `int()` makes a number of it.',
      '`int("7")` is 7. `float("2.5")` is 2.5. `str(7)` goes the other way.',
      '`int("cat")` crashes: there is no number in it.',
    ],
    demo: 'age = int("11")\nprint("Next year:", age + 1)',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `print(int("${a}") + ${b})`,
          a: `${a + b}`,
          why: 'int() turned the text into a number, so + calculates.',
        };
      },
      r => {
        const a = r.n(8, 15);
        return {
          t: 'fix',
          q: `Somebody types ${a}. It should show ${a + 1}, but it crashes.`,
          c: 'age = input()\nprint(age + 1)',
          say: [`${a}`],
          sol: 'age = int(input())\nprint(age + 1)',
          ok: (c, o) => o.trim() === `${a + 1}` && /input/.test(c),
          why: 'int( ) around input() makes it a number.',
        };
      },
      r => {
        const a = r.n(3, 9),
          b = r.n(3, 9);
        return {
          t: 'write',
          q: 'Ask for two numbers and show them multiplied.',
          c: '',
          say: [`${a}`, `${b}`],
          sol: 'a = int(input())\nb = int(input())\nprint(a * b)',
          ok: (c, o) => new RegExp(`(^|\\D)${a * b}\\s*$`).test(o) && !new RegExp(`print\\(${a * b}`).test(c),
          why: 'Both answers need int().',
        };
      },
    ],
  },
  'py.if': {
    t: [
      'A program that always does the same is boring. `if` lets it decide.',
      '`if score > 9:` asks a yes-or-no question. The lines that are moved to the right only run when the answer is yes. `else:` is for no.',
      'To ask if two things are the same, you need two: `==`. One = puts a value in.',
    ],
    demo: 'lives = 0\nif lives > 0:\n    print("Go on!")\nelse:\n    print("Game over")',
    g: [
      r => {
        const a = r.n(1, 9),
          b = r.n(1, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `x = ${a}\nif x > ${b}:\n    print("big")\nelse:\n    print("small")`,
          a: a > b ? 'big' : 'small',
          why: `${a} > ${b} is ${a > b}.` + (a === b ? ' Equal is not bigger.' : ''),
        };
      },
      r => {
        const a = r.n(1, 9);
        return {
          t: 'type',
          q: 'What does this show? Look at the spaces.',
          c: `x = ${a}\nif x > 10:\n    print("A")\nprint("B")`,
          a: 'B',
          why: 'B is not moved to the right, so it does not belong to the if. It always runs.',
        };
      },
      r => {
        const p = r.of(THINGS);
        return {
          t: 'fix',
          q: 'It should compare, but it crashes.',
          c: `item = "${p}"\nif item = "${p}":\n    print("Found it")`,
          sol: `item = "${p}"\nif item == "${p}":\n    print("Found it")`,
          ok: (c, o) => o.trim() === 'Found it' && /==/.test(c),
          why: '== asks. = puts in.',
        };
      },
      r => {
        const a = r.n(10, 60),
          yes = a >= 18;
        return {
          t: 'write',
          q: 'Show adult if age is 18 or more, otherwise child.',
          c: `age = ${a}\n`,
          sol: `age = ${a}\nif age >= 18:\n    print("adult")\nelse:\n    print("child")`,
          ok: (c, o) => o.trim().toLowerCase() === (yes ? 'adult' : 'child') && /if\b.*:/.test(c) && /else/.test(c),
          why: '>= means more than, or the same.',
        };
      },
    ],
  },
  'py.elif': {
    t: [
      'Sometimes there are more than two ways.',
      '`elif` means: if that was a no, ask this. Python goes from top to bottom and takes the FIRST yes. The others are skipped.',
      'So the order matters: put the hardest question first.',
    ],
    demo: 'points = 75\nif points > 90:\n    print("gold")\nelif points > 60:\n    print("silver")\nelse:\n    print("try again")',
    g: [
      r => {
        const a = r.of([3, 8, 15, 30]);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `x = ${a}\nif x > 5:\n    print("A")\nelif x > 10:\n    print("B")\nelse:\n    print("C")`,
          a: a > 5 ? 'A' : 'C',
          why: a > 10 ? 'x > 5 is already a yes, so B is never asked.' : 'The first yes wins.',
        };
      },
      r => {
        const a = r.n(-9, 9);
        return {
          t: 'write',
          q: 'Show plus, minus or zero, depending on n.',
          c: `n = ${a}\n`,
          sol: `n = ${a}\nif n > 0:\n    print("plus")\nelif n < 0:\n    print("minus")\nelse:\n    print("zero")`,
          ok: (c, o) => o.trim().toLowerCase() === (a > 0 ? 'plus' : a < 0 ? 'minus' : 'zero') && /elif/.test(c),
          why: 'Two questions, and else for what is left.',
        };
      },
    ],
  },
  'py.for': {
    t: [
      'Doing the same to many things is what computers are best at.',
      '`for name in names:` takes the things one by one. Each round, name is the next one. `range(5)` gives 0, 1, 2, 3, 4.',
      '`range(5)` stops BEFORE 5. That is five rounds, but the last number is 4.',
    ],
    demo: 'for pet in ["cat", "owl"]:\n    print("Hello,", pet)\nfor i in range(3):\n    print(i)',
    g: [
      r => {
        const a = r.n(3, 7);
        return {
          t: 'type',
          q: 'What is the last number it shows?',
          c: `for i in range(${a}):\n    x = i\nprint(x)`,
          a: `${a - 1}`,
          why: `range(${a}) starts at 0 and stops before ${a}.`,
        };
      },
      r => {
        const l = r.some([2, 3, 4, 5, 6, 7], 3);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `total = 0\nfor n in [${l.join(', ')}]:\n    total += n\nprint(total)`,
          a: `${l.reduce((a, b) => a + b)}`,
          why: 'Each round adds the next number. print comes after the loop, so it shows only the end.',
        };
      },
      r => {
        const a = r.n(3, 6);
        return {
          t: 'fix',
          q: `It should count from 1 to ${a}. It starts at 0 and stops too early.`,
          c: `for i in range(${a}):\n    print(i)`,
          sol: `for i in range(1, ${a + 1}):\n    print(i)`,
          ok: (c, o) => lines(o).join() === [...Array(a).keys()].map(x => x + 1).join() && /for/.test(c),
          why: 'range(start, end): the end is left out, so go one further. print(i + 1) works too.',
        };
      },
      r => {
        const l = r.some(THINGS, 3);
        return {
          t: 'write',
          q: 'Show every thing in bag, each on its own line. Use a loop.',
          c: `bag = ["${l.join('", "')}"]\n`,
          sol: `bag = ["${l.join('", "')}"]\nfor thing in bag:\n    print(thing)`,
          ok: (c, o) => lines(o).join() === l.join() && /for\b.*\bin\b/.test(c),
          why: 'You get the thing itself. No counting needed.',
        };
      },
    ],
  },
  'py.while': {
    t: [
      '`for` knows how often. `while` does not: it goes on as long as something is true.',
      '`while lives > 0:` asks before every round. When the answer is no, it stops.',
      'Something INSIDE the loop must change the answer. Otherwise it runs forever.',
    ],
    demo: 'fuel = 3\nwhile fuel > 0:\n    print("Flying,", fuel)\n    fuel -= 1\nprint("Landed")',
    g: [
      r => {
        const a = r.n(6, 12),
          b = r.n(2, 4);
        let x = a;
        while (x > 0) x -= b;
        return {
          t: 'type',
          q: 'What does this show?',
          c: `x = ${a}\nwhile x > 0:\n    x -= ${b}\nprint(x)`,
          a: `${x}`,
          why: 'It only stops when x is not more than 0 any more.',
        };
      },
      r => {
        const a = r.n(3, 5);
        return {
          t: 'fix',
          q: `It should count ${a} down to 1. It never stops!`,
          c: `n = ${a}\nwhile n > 0:\n    print(n)`,
          sol: `n = ${a}\nwhile n > 0:\n    print(n)\n    n -= 1`,
          ok: (c, o) => lines(o).join() === [...Array(a).keys()].map(x => a - x).join() && /while/.test(c),
          why: 'n never changed, so n > 0 stayed true.',
        };
      },
      r => {
        const a = r.n(2, 3),
          e = r.of([50, 100]);
        let x = a;
        while (x <= e) x *= 2;
        return {
          t: 'write',
          q: `Double x until it is more than ${e}. Then show it.`,
          c: `x = ${a}\n`,
          sol: `x = ${a}\nwhile x <= ${e}:\n    x *= 2\nprint(x)`,
          ok: (c, o) => o.trim() === `${x}` && /while/.test(c),
          why: 'Ask the opposite: go on while it is NOT enough yet.',
        };
      },
    ],
  },
  'py.break': {
    t: [
      'Sometimes you know in the middle of a loop that you are done.',
      '`break` jumps out of the loop at once. `continue` skips the rest of this round and starts the next.',
      '`break` only leaves the loop it stands in, not the whole program.',
    ],
    demo: 'for n in range(10):\n    if n == 3:\n        break\n    print(n)\nprint("out")',
    g: [
      r => {
        const a = r.n(2, 5);
        return {
          t: 'type',
          q: 'How many lines does this show?',
          c: `k = 0\nfor i in range(10):\n    if i == ${a}:\n        break\n    k += 1\nprint(k)`,
          a: `${a}`,
          why: `Rounds 0 to ${a - 1} are finished: that is ${a}.`,
        };
      },
      r => {
        const l = r.some(THINGS, 4),
          i = r.n(1, 2);
        return {
          t: 'write',
          q: `Show the things one by one, and stop as soon as you have shown ${l[i]}.`,
          c: `bag = ["${l.join('", "')}"]\n`,
          sol: `bag = ["${l.join('", "')}"]\nfor x in bag:\n    print(x)\n    if x == "${l[i]}":\n        break`,
          ok: (c, o) => lines(o).join() === l.slice(0, i + 1).join() && /break/.test(c),
          why: 'First show it, then ask if it was the one.',
        };
      },
    ],
  },
  'py.list': {
    t: [
      'Ten players, ten names? No. One list keeps them all, in order.',
      '`players = ["Mia", "Leo"]`. You get one with its number: `players[0]`. `len(players)` says how many.',
      'Counting starts at 0. The last one of three is number 2. `players[-1]` is always the last.',
    ],
    demo: 'bag = ["map", "rope", "key"]\nprint(bag[0])\nprint(bag[-1])\nprint(len(bag))',
    g: [
      r => {
        const l = r.some(PETS, 4),
          i = r.n(1, 3);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `p = ["${l.join('", "')}"]\nprint(p[${i}])`,
          a: l[i],
          why: `Count from 0: ${l.map((x, j) => j + ' ' + x).join(', ')}.`,
        };
      },
      r => {
        const l = r.some([3, 5, 7, 9, 11], 3);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `n = [${l.join(', ')}]\nn[0] = 1\nprint(n[0] + n[-1])`,
          a: `${1 + l[2]}`,
          why: 'You can put something new in a place. -1 is the last.',
        };
      },
      r => {
        const l = r.some(PEOPLE, 3);
        return {
          t: 'fix',
          q: 'It should show the last name, but it crashes.',
          c: `team = ["${l.join('", "')}"]\nprint(team[3])`,
          sol: `team = ["${l.join('", "')}"]\nprint(team[2])`,
          ok: (c, o) => o.trim() === l[2] && /team\[/.test(c),
          why: 'Three things have the numbers 0, 1, 2. team[-1] works too.',
        };
      },
      r => {
        const l = r.some(THINGS, 3);
        return {
          t: 'write',
          q: `Make a list called bag with ${l.join(', ')}. Show how many there are.`,
          c: '',
          sol: `bag = ["${l.join('", "')}"]\nprint(len(bag))`,
          ok: (c, o) => o.trim() === '3' && /bag\s*=\s*\[/.test(c) && /len\s*\(/.test(c),
          why: 'Square brackets, commas, and quotes around each text.',
        };
      },
    ],
  },
  'py.append': {
    t: [
      'A list can grow while the program runs.',
      '`bag.append("key")` puts it at the end. `bag.remove("key")` takes it out. `"key" in bag` asks if it is there.',
      '`append` changes the list itself and gives nothing back. `bag = bag.append(x)` throws your bag away!',
    ],
    demo: 'bag = []\nbag.append("map")\nbag.append("key")\nprint(bag, "map" in bag)',
    g: [
      r => {
        const a = r.n(1, 5),
          b = r.n(6, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `n = [${a}]\nn.append(${b})\nn.append(${a})\nprint(len(n))`,
          a: '3',
          why: 'One at the start, two added. The same number twice is fine.',
        };
      },
      r => {
        const x = r.of(THINGS);
        return {
          t: 'fix',
          q: 'It shows None. It should show the bag.',
          c: `bag = ["map"]\nbag = bag.append("${x}")\nprint(bag)`,
          sol: `bag = ["map"]\nbag.append("${x}")\nprint(bag)`,
          ok: (c, o) => o.trim() === `['map', '${x}']` && /append/.test(c),
          why: 'append gives nothing back. Just call it.',
        };
      },
      r => {
        const a = r.n(3, 5);
        return {
          t: 'write',
          q: `Start with an empty list called n. With a loop, put in 0 to ${a - 1}. Show the list.`,
          c: '',
          sol: `n = []\nfor i in range(${a}):\n    n.append(i)\nprint(n)`,
          ok: (c, o) => o.trim() === `[${[...Array(a).keys()].join(', ')}]` && /append/.test(c) && /for/.test(c),
          why: 'The list starts before the loop, or it is empty again each round.',
        };
      },
    ],
  },
  'py.dict': {
    t: [
      'Looking things up by number is hard to remember. A dictionary looks up by name.',
      '`price = {"tea": 2, "cake": 4}`. `price["tea"]` is 2. `price["milk"] = 1` adds one.',
      'Ask for something that is not there, and it crashes. `price.get("beer", 0)` gives 0 instead.',
    ],
    demo: 'health = {"Slime": 8, "Dragon": 40}\nhealth["Slime"] -= 3\nfor name in health:\n    print(name, health[name])',
    g: [
      r => {
        const l = r.some(THINGS, 2),
          a = r.n(2, 9),
          b = r.n(10, 20);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `price = {"${l[0]}": ${a}, "${l[1]}": ${b}}\nprint(price["${l[1]}"] - price["${l[0]}"])`,
          a: `${b - a}`,
          why: 'Each name is swapped for its value.',
        };
      },
      r => {
        const x = r.of(PETS),
          a = r.n(2, 6);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `n = {"${x}": ${a}}\nn["${x}"] += 1\nn["ant"] = 1\nprint(len(n), n["${x}"])`,
          a: `2 ${a + 1}`,
          why: '"ant" was new, so now there are two. The other one only changed.',
        };
      },
      r => {
        const p = r.some(PEOPLE, 2),
          a = r.n(5, 15),
          b = r.n(5, 15);
        return {
          t: 'write',
          q: `Make a dictionary called ages: ${p[0]} is ${a}, ${p[1]} is ${b}. Then show the age of ${p[1]}, taken from it.`,
          c: '',
          sol: `ages = {"${p[0]}": ${a}, "${p[1]}": ${b}}\nprint(ages["${p[1]}"])`,
          ok: (c, o) => o.trim() === `${b}` && /ages\s*=\s*\{/.test(c) && /ages(\[|\.get)/.test(c),
          why: 'Name, colon, value. Commas between the pairs.',
        };
      },
    ],
  },
  'py.def': {
    t: [
      'You write the same lines again and again? Give them a name, once.',
      '`def greet(name):` makes the tool. `greet("Mia")` uses it. What you put in the brackets lands in name.',
      '`def` alone does nothing you can see. It only runs when you call it, with ( ).',
    ],
    demo: 'def cheer(name, times):\n    for i in range(times):\n        print("Go", name)\n\ncheer("Mia", 2)\ncheer("Leo", 1)',
    g: [
      r => {
        const a = r.n(2, 4),
          b = r.n(1, 3);
        return {
          t: 'type',
          q: 'How often does it show hi?',
          c: `def hi():\n    print("hi")\nfor i in range(${a}):\n    hi()`,
          cnt: 'hi',
          a: `${a}`,
          why: 'def shows nothing. Each hi() shows it once.',
        };
      },
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'fix',
          q: `It should show Hello ${n}, but nothing happens.`,
          c: `def hello(name):\n    print("Hello", name)\n\nhello`,
          sol: `def hello(name):\n    print("Hello", name)\n\nhello("${n}")`,
          ok: (c, o) => o.trim() === `Hello ${n}` && /def hello/.test(c),
          why: 'Without ( ) you only point at it. hello("...") calls it.',
        };
      },
      r => {
        const x = r.of(['*', '=', '#']);
        return {
          t: 'write',
          q: `Make a function line(n) that shows n times ${x} in one line. Call it with 5.`,
          c: '',
          sol: `def line(n):\n    print("${x}" * n)\n\nline(5)`,
          ok: (c, o) => lines(o).includes(x.repeat(5)) && /def line\s*\(\s*\w+/.test(c),
          why: 'A text times a number repeats it.',
        };
      },
    ],
  },
  'py.return': {
    t: [
      '`print` shows an answer to people. `return` hands it back to your program, so that it can go on with it.',
      '`x = double(4)` puts what comes back into x. After `return`, the function is over.',
      'Forget `return`, and you get `None`: nothing.',
    ],
    demo: 'def double(n):\n    return n * 2\n\nx = double(4)\nprint(x + 1, double(double(3)))',
    g: [
      r => {
        const a = r.n(2, 6),
          b = r.n(1, 5);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `def f(x):\n    return x + ${b}\nprint(f(f(${a})))`,
          a: `${a + 2 * b}`,
          why: 'The inside runs first, and its answer goes into the outside.',
        };
      },
      r => {
        const a = r.n(3, 9);
        return {
          t: 'fix',
          q: `It shows None. It should show ${a * a}.`,
          c: `def square(n):\n    n * n\n\nprint(square(${a}))`,
          sol: `def square(n):\n    return n * n\n\nprint(square(${a}))`,
          ok: (c, o) => o.trim() === `${a * a}` && /def square/.test(c),
          why: 'It worked out the answer, but never gave it back.',
        };
      },
      r => {
        const a = r.n(2, 9),
          b = r.n(11, 20);
        return {
          t: 'write',
          q: `Make bigger(a, b) that returns the bigger one. Show bigger(${a}, ${b}).`,
          c: '',
          sol: `def bigger(a, b):\n    if a > b:\n        return a\n    return b\n\nprint(bigger(${a}, ${b}))`,
          ok: (c, o) => o.trim() === `${b}` && /def bigger/.test(c) && /return/.test(c),
          why: 'After a return the function is over, so you do not even need else.',
        };
      },
    ],
  },
  'py.import': {
    t: [
      'Others already made thousands of tools. `import` brings them in.',
      '`import random`, then `random.randint(1, 6)` throws a dice and `random.choice(list)` picks one.',
      'Never call your own file `random.py`. Python would import yours!',
    ],
    demo: 'import random\ndice = random.randint(1, 6)\nprint(1 <= dice <= 6)\nprint(random.choice(["map", "map"]))',
    g: [
      r => {
        const a = r.n(3, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `import random\nx = random.randint(${a}, ${a})\nprint(x)`,
          a: `${a}`,
          why: `A number from ${a} to ${a}: both ends count, so there is only one.`,
        };
      },
      r => ({
        t: 'fix',
        q: 'It crashes. What is missing?',
        c: 'x = random.randint(1, 6)\nprint("ok" if x < 7 else "no")',
        sol: 'import random\nx = random.randint(1, 6)\nprint("ok" if x < 7 else "no")',
        ok: (c, o) => o.trim() === 'ok' && /import/.test(c),
        why: 'The tool must be brought in first, at the top.',
      }),
      r => ({
        t: 'write',
        q: 'Throw two dice and show their sum.',
        c: '',
        sol: 'import random\nprint(random.randint(1, 6) + random.randint(1, 6))',
        ok: (c, o) => {
          const n = +o.trim().split(/\s+/).pop();
          return n >= 2 && n <= 12 && (c.match(/randint|randrange|choice/g) || []).length >= 1 && /\+|sum/.test(c);
        },
        why: 'Two throws. randint(2, 12) would not be the same: 7 comes up more often with two dice.',
      }),
    ],
  },
  'py.try': {
    t: [
      'Some things can go wrong that are not your fault: somebody types cat instead of a number.',
      '`try:` does it. If that error comes up, `except ValueError:` runs instead of a crash.',
      'Say WHICH error you expect. A bare `except:` hides your own mistakes too.',
    ],
    demo: 'try:\n    n = int("cat")\nexcept ValueError:\n    n = 0\nprint(n)',
    g: [
      r => {
        const a = r.of(['7', 'cat', '12', 'x']);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `try:\n    n = int("${a}")\n    print("A")\nexcept ValueError:\n    print("B")`,
          a: /\d/.test(a) ? 'A' : 'B',
          why: /\d/.test(a)
            ? 'Nothing went wrong, so except is skipped.'
            : 'int() fails, so it jumps straight to except. A is never reached.',
        };
      },
      r => ({
        t: 'write',
        q: 'Ask for a number. Show it doubled, or show: not a number',
        c: '',
        say: ['hello'],
        sol: 'try:\n    n = int(input())\n    print(n * 2)\nexcept ValueError:\n    print("not a number")',
        ok: (c, o) => /not a number\s*$/i.test(o) && /except/.test(c),
        why: 'The risky line goes in try.',
      }),
    ],
  },
  'py.slice': {
    t: [
      'Often you need only a piece of a text or a list.',
      '`word[0:3]` is the first three. `word[2:]` is from number 2 to the end. `word[:2]` is up to number 2.',
      'The start counts, the end does not. That way `[0:3]` is exactly 3 long.',
    ],
    demo: 'w = "robot"\nprint(w[0:3])\nprint(w[3:])\nprint(w[::-1])',
    g: [
      r => {
        const w = r.of(['python', 'dragon', 'rocket', 'planet']),
          a = r.n(0, 2),
          b = r.n(3, 5);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `print("${w}"[${a}:${b}])`,
          a: w.slice(a, b),
          why: `From number ${a} up to, but without, number ${b}.`,
        };
      },
      r => {
        const w = r.of(['castle', 'monster', 'galaxy']);
        return {
          t: 'write',
          q: 'Show only the first letter and the last letter of w, together.',
          c: `w = "${w}"\n`,
          sol: `w = "${w}"\nprint(w[0] + w[-1])`,
          ok: (c, o) => o.trim() === w[0] + w.slice(-1) && /\[/.test(c),
          why: '0 is the first, -1 the last.',
        };
      },
    ],
  },
  'py.comp': {
    t: [
      'Make a new list out of an old one: that happens so often that there is one line for it.',
      '`[n * 2 for n in numbers]`. Read it from the middle: for each n in numbers, take `n * 2`. With an `if` at the end you only take some.',
      'If it gets too long to read, a normal loop is better.',
    ],
    demo: 'n = [1, 2, 3, 4]\nprint([x * 10 for x in n])\nprint([x for x in n if x > 2])',
    g: [
      r => {
        const l = r.some([1, 2, 3, 4, 5, 6], 3),
          k = r.n(2, 4);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `print([x * ${k} for x in [${l.join(', ')}]])`,
          a: `[${l.map(x => x * k).join(', ')}]`,
          why: 'Each one is multiplied, the order stays.',
        };
      },
      r => {
        const l = r.some(PEOPLE, 3);
        return {
          t: 'write',
          q: 'In one line, make big: all names in capital letters. Show it. (.upper() makes capitals)',
          c: `names = ["${l.join('", "')}"]\n`,
          sol: `names = ["${l.join('", "')}"]\nbig = [n.upper() for n in names]\nprint(big)`,
          ok: (c, o) => o.trim() === `['${l.map(x => x.toUpperCase()).join("', '")}']` && /\[.*for.*in.*\]/.test(c),
          why: 'What you want first, then for ... in ...',
        };
      },
    ],
  },
  'py.enumerate': {
    t: [
      'Sometimes you need the thing AND its number.',
      '`for i, name in enumerate(names):` gives both. `enumerate(names, 1)` starts counting at 1.',
      'It replaces `range(len(names))`, which is harder to read and easier to get wrong.',
    ],
    demo: 'for i, pet in enumerate(["cat", "owl"], 1):\n    print(i, pet)',
    g: [
      r => {
        const l = r.some(PETS, 3);
        return {
          t: 'type',
          q: 'What does the last line say?',
          c: `for i, p in enumerate(["${l.join('", "')}"]):\n    x = i\nprint(x, p)`,
          a: `2 ${l[2]}`,
          why: 'It counts from 0, so the third one is number 2.',
        };
      },
      r => {
        const l = r.some(PEOPLE, 3);
        return {
          t: 'write',
          q: `Show a ranking: 1 ${l[0]}, 2 ${l[1]}, 3 ${l[2]}, each on its own line.`,
          c: `top = ["${l.join('", "')}"]\n`,
          sol: `top = ["${l.join('", "')}"]\nfor i, name in enumerate(top, 1):\n    print(i, name)`,
          ok: (c, o) =>
            lines(o)
              .map(x => x.replace(/[^\w]+/g, ' ').trim())
              .join() === l.map((x, i) => `${i + 1} ${x}`).join() && /enumerate/.test(c),
          why: 'The 1 at the end is where it starts to count.',
        };
      },
    ],
  },
  'py.with': {
    t: [
      'When the program ends, all its names are forgotten. A file stays.',
      '`with open("notes.txt", "w") as f:` opens it, and closes it by itself after the lines on the right. `"w"` starts new, `"a"` adds, `"r"` reads.',
      '`"w"` empties an old file at once, even before you write anything.',
    ],
    demo: 'with open("test.txt", "w") as f:\n    f.write("hi\\n")\nwith open("test.txt") as f:\n    print(f.read())',
    g: [
      r => {
        const a = r.n(1, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `with open("t.txt", "w") as f:\n    f.write("old")\nwith open("t.txt", "w") as f:\n    f.write("${a}")\nprint(open("t.txt").read())`,
          a: `${a}`,
          why: '"w" starts from nothing each time. "a" would have added it.',
        };
      },
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'write',
          q: `Write ${n} into a file called hero.txt. Then read the file and show what is in it.`,
          c: '',
          sol: `with open("hero.txt", "w") as f:\n    f.write("${n}")\nwith open("hero.txt") as f:\n    print(f.read())`,
          ok: (c, o) => o.trim() === n && (c.match(/open\s*\(/g) || []).length >= 2 && /write/.test(c),
          why: 'First "w", then open it again to read.',
        };
      },
    ],
  },
  'py.class': {
    t: [
      'Ten monsters, each with a name, health and an attack. A class is the plan, and you build as many as you want from it.',
      '`__init__` runs when you make one. `self` means: this one here. `self.health` is its own health.',
      'Every function in a class gets `self` first. But you do not write it when you call: `m.hit(3)`.',
    ],
    demo: 'class Monster:\n    def __init__(self, name, health):\n        self.name = name\n        self.health = health\n    def hit(self, n):\n        self.health -= n\n\na = Monster("Slime", 8)\nb = Monster("Bat", 5)\na.hit(3)\nprint(a.health, b.health)',
    g: [
      r => {
        const a = r.n(8, 15),
          b = r.n(1, 5);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `class Robot:\n    def __init__(self):\n        self.power = ${a}\n    def walk(self):\n        self.power -= ${b}\n\nx = Robot()\ny = Robot()\nx.walk()\nprint(x.power, y.power)`,
          a: `${a - b} ${a}`,
          why: 'Each one has its own power. Only x walked.',
        };
      },
      r => {
        const n = r.of(PETS);
        return {
          t: 'write',
          q: 'Make a class Pet that keeps a name. Make one, and show its name.',
          c: '',
          sol: `class Pet:\n    def __init__(self, name):\n        self.name = name\n\np = Pet("${n}")\nprint(p.name)`,
          ok: (c, o) => /class Pet/.test(c) && /self\.name\s*=/.test(c) && /\.name/.test(c) && o.trim().length > 0,
          why: 'self.name = name keeps it. Without self it would be forgotten at once.',
        };
      },
    ],
  },
  // ---------------------------------------------------------------- HTML
  'html.tag': {
    t: [
      'A web page is a text file. Tags tell the browser what each piece is.',
      '`<b>loud</b>`: an opening tag, the text, and the same tag with a / to close it. Tags can sit inside each other, like boxes.',
      'Forget to close it, and everything after it belongs to it too.',
    ],
    demo: 'I am <b>very <i>loud</i></b> and then quiet.',
    g: [
      r => {
        const w = r.of(['Watch out', 'Hurry', 'Secret']);
        return {
          t: 'write',
          q: `Make the word ${w} bold with <b>.`,
          c: '',
          sol: `<b>${w}</b>`,
          ok: c => new RegExp(`<b>\\s*${w}\\s*</b>`, 'i').test(c),
          why: 'Open, text, close.',
        };
      },
      r => ({
        t: 'fix',
        q: 'All of the page is bold! Only Stop should be.',
        c: '<b>Stop and look.',
        sol: '<b>Stop</b> and look.',
        ok: c => /<b>\s*Stop\s*<\/b>\s*and look/i.test(c),
        why: '</b> says where bold ends.',
      }),
      r => ({
        t: 'pick',
        q: 'Which one is right?',
        a: ['<b><i>hi</i></b>', '<b><i>hi</b></i>', '<b><i>hi<b><i>'],
        why: 'What opens last closes first, like boxes inside boxes.',
      }),
    ],
  },
  'html.h1': {
    t: [
      'A page needs titles, so that people see at once what it is about.',
      '`<h1>` is the biggest, `<h2>` smaller, down to `<h6>`. They say how important it is; how it looks is changed later with CSS.',
      'Do not use a title only to get big letters. That is what CSS is for.',
    ],
    demo: '<h1>My games</h1>\n<h2>Racing</h2>\n<h2>Puzzles</h2>',
    g: [
      r => {
        const n = r.of(['Space Cats', 'Robot Club', 'My World']);
        return {
          t: 'write',
          q: `Write the biggest title: ${n}. Under it a smaller one: News.`,
          c: '',
          sol: `<h1>${n}</h1>\n<h2>News</h2>`,
          ok: c => new RegExp(`<h1>\\s*${n}\\s*</h1>`, 'i').test(c) && /<h[2-6]>\s*News\s*<\/h/i.test(c),
          why: '1 is the biggest. A bigger number is a smaller title.',
        };
      },
      r => ({
        t: 'pick',
        q: 'How many <h1> does a good page have?',
        a: ['one', 'as many as you like', 'none'],
        why: 'It is the name of the page.',
      }),
    ],
  },
  'html.p': {
    t: [
      'Text without tags runs together into one block. A paragraph keeps a thought together, with space around it.',
      '`<p>First thought.</p> <p>Second thought.</p>`',
      'Pressing Enter in your code does nothing on the page. The browser turns all spaces and new lines into one space.',
    ],
    demo: '<p>One\n\n\nstill one line.</p>\n<p>Now a new one.</p>',
    g: [
      r => ({
        t: 'fix',
        q: 'It should be two pieces of text. It is all in one line.',
        c: 'I like games.\n\nI like robots.',
        sol: '<p>I like games.</p>\n<p>I like robots.</p>',
        ok: c => (c.match(/<p>[^<]+<\/p>/gi) || []).length === 2,
        why: 'Each thought in its own <p>.',
      }),
      r => ({
        t: 'pick',
        q: 'You leave 5 empty lines between two words. What do you see?',
        a: ['one space', '5 empty lines', 'an error'],
        why: 'Only tags and CSS make space.',
      }),
    ],
  },
  'html.a': {
    t: [
      'Links make the web a web.',
      '`<a href="https://kindlehub.pro">Play</a>`. `href` is where to go, and the text between is what people click. Things like `href="..."` inside a tag are called attributes: extra facts about it.',
      'Without `https://` the browser looks for a file next to your page.',
    ],
    demo: '<a href="https://kindlehub.pro">KindleHub</a>',
    g: [
      r => {
        const s = r.of(['example.com', 'python.org', 'kindlehub.pro']);
        return {
          t: 'write',
          q: `Make a link to https://${s} that says Click me.`,
          c: '',
          sol: `<a href="https://${s}">Click me</a>`,
          ok: c =>
            new RegExp(`<a\\s[^>]*href=["']https://${s.replace('.', '\\.')}/?["'][^>]*>\\s*Click me\\s*</a>`, 'i').test(
              c,
            ),
          why: 'The address in quotes, the words between the tags.',
        };
      },
      r => ({
        t: 'fix',
        q: 'You can see the link, but it leads nowhere.',
        c: '<a>https://python.org</a>',
        sol: '<a href="https://python.org">https://python.org</a>',
        ok: c => /<a\s[^>]*href=["']https:\/\/python\.org\/?["']/i.test(c),
        why: 'The browser only follows href.',
      }),
    ],
  },
  'html.img': {
    t: [
      'A picture says more than words.',
      '`<img src="cat.png" alt="My cat">`. `src` is the file, next to your page. `alt` says it in words, for people who cannot see it.',
      '`<img>` has nothing inside, so it has no closing tag.',
    ],
    demo: '<img src="cat.png" alt="A cat on a robot">',
    g: [
      r => {
        const p = r.of(PETS);
        return {
          t: 'write',
          q: `Show the picture ${p}.png. Say in words what it is.`,
          c: '',
          sol: `<img src="${p}.png" alt="My ${p}">`,
          ok: c => new RegExp(`<img\\s[^>]*src=["']${p}\\.png["']`, 'i').test(c) && /alt=["'][^"']+["']/i.test(c),
          why: 'src and alt, both in quotes.',
        };
      },
      r => ({
        t: 'pick',
        q: 'Which tag has no closing tag?',
        a: ['<img>', '<p>', '<h1>'],
        why: 'There is nothing to put inside a picture.',
      }),
    ],
  },
  'html.ul': {
    t: [
      'Lists are everywhere: menus, scores, shopping.',
      '`<ul>` is the whole list, and each thing in it is an `<li>`. With `<ol>` you get numbers instead of dots.',
      '`<li>` always stands inside `<ul>` or `<ol>`, never alone.',
    ],
    demo: '<ol>\n  <li>Wake up</li>\n  <li>Code</li>\n</ol>',
    g: [
      r => {
        const l = r.some(THINGS, 3);
        return {
          t: 'write',
          q: `Make a list with dots: ${l.join(', ')}.`,
          c: '',
          sol: `<ul>\n  <li>${l.join('</li>\n  <li>')}</li>\n</ul>`,
          ok: c => /<ul>[\s\S]*<\/ul>/i.test(c) && l.every(x => new RegExp(`<li>\\s*${x}\\s*</li>`, 'i').test(c)),
          why: 'One <ul>, three <li>.',
        };
      },
      r => ({
        t: 'fix',
        q: 'It should count 1, 2, but shows dots.',
        c: '<ul>\n  <li>Start</li>\n  <li>Win</li>\n</ul>',
        sol: '<ol>\n  <li>Start</li>\n  <li>Win</li>\n</ol>',
        ok: c => /<ol>[\s\S]*<li>[\s\S]*<\/ol>/i.test(c) && !/<\/?ul>/i.test(c),
        why: 'o for ordered: it has an order, so it gets numbers. Change the closing tag too.',
      }),
    ],
  },
  'html.button': {
    t: [
      'People love to press things.',
      '`<button id="go">Go</button>`. The id is its own name, so that JavaScript can find it later.',
      'A button alone does nothing. JavaScript has to listen to it.',
    ],
    demo: '<button id="go">Launch</button>',
    g: [
      r => {
        const w = r.of(['jump', 'fire', 'start']);
        return {
          t: 'write',
          q: `Make a button with the id ${w} that says ${w[0].toUpperCase() + w.slice(1)}!`,
          c: '',
          sol: `<button id="${w}">${w[0].toUpperCase() + w.slice(1)}!</button>`,
          ok: c => new RegExp(`<button\\s[^>]*id=["']${w}["'][^>]*>\\s*${w}\\s*!?\\s*</button>`, 'i').test(c),
          why: 'id goes inside the opening tag.',
        };
      },
      r => ({
        t: 'pick',
        q: 'Two buttons have the same id. Is that all right?',
        a: ['no, an id belongs to one thing', 'yes, always', 'only for buttons'],
        why: 'If many share a name, use class.',
      }),
    ],
  },
  'html.input': {
    t: [
      'Python has `input()`. On a page, people type into a box.',
      '`<input id="name" placeholder="Your name">`. `placeholder` is the grey hint. `type="number"` only takes numbers.',
      'Like in Python, what you read from it is always text.',
    ],
    demo: '<input id="name" placeholder="Your name">\n<input type="color">',
    g: [
      r => {
        const w = r.of(['age', 'city', 'team']);
        return {
          t: 'write',
          q: `Make a box to type in, with the id ${w} and a grey hint.`,
          c: '',
          sol: `<input id="${w}" placeholder="Your ${w}">`,
          ok: c => new RegExp(`<input\\s[^>]*id=["']${w}["']`, 'i').test(c) && /placeholder=["'][^"']+["']/i.test(c),
          why: 'input has no closing tag, like img.',
        };
      },
      r => ({
        t: 'pick',
        q: 'Which box only takes numbers?',
        a: ['<input type="number">', '<input number>', '<number>'],
        why: 'type says what kind of box it is.',
      }),
    ],
  },
  'html.div': {
    t: [
      'To move, colour or hide things together, put them in one box.',
      '`<div>` is a box you cannot see. It only groups. CSS and JavaScript can then handle the whole group at once.',
      'If there is a better word, use it: `<header>`, `<main>`, `<footer>`, `<section>` are divs with a meaning.',
    ],
    demo: '<div class="card">\n  <h2>Mia</h2>\n  <p>Level 7</p>\n</div>',
    g: [
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'write',
          q: `Put a title ${n} (h2) and a paragraph together in one div.`,
          c: '',
          sol: `<div>\n  <h2>${n}</h2>\n  <p>Likes robots</p>\n</div>`,
          ok: c => new RegExp(`<div[^>]*>\\s*<h2>\\s*${n}\\s*</h2>\\s*<p>[^<]+</p>\\s*</div>`, 'i').test(c),
          why: 'Both sit inside, and the div closes last.',
        };
      },
    ],
  },
  'html.class': {
    t: [
      'CSS and JavaScript need names to find things.',
      '`class="card"` can be on many things: they all get the same look. `id="score"` is for exactly one thing.',
      'In HTML you write only the word. The dot (`.card`) and the hash (`#score`) come in CSS and JavaScript.',
    ],
    demo: '<p class="big" id="score">0</p>\n<p class="big">Hello</p>',
    g: [
      r => {
        const l = r.some(PEOPLE, 2);
        return {
          t: 'write',
          q: `Two paragraphs, ${l[0]} and ${l[1]}, that will get the same look. Give them the class player.`,
          c: '',
          sol: `<p class="player">${l[0]}</p>\n<p class="player">${l[1]}</p>`,
          ok: c => (c.match(/<p\s[^>]*class=["'][^"']*\bplayer\b[^"']*["'][^>]*>[^<]+<\/p>/gi) || []).length === 2,
          why: 'The same class on both.',
        };
      },
      r => ({
        t: 'fix',
        q: 'The name is written wrong for HTML.',
        c: '<p class=".hero">Mia</p>',
        sol: '<p class="hero">Mia</p>',
        ok: c => /class=["']hero["']/.test(c),
        why: 'The dot belongs in CSS only.',
      }),
    ],
  },
  // ---------------------------------------------------------------- CSS
  'css.rule': {
    t: [
      'HTML says what things are. CSS says how they look.',
      '`h1 { color: gold; }`: first who it is for. Then, in `{ }`, what and how: a word, a colon, a value, a semicolon.',
      'Forget one ; and the next line stops working too. The browser never complains, it just skips.',
    ],
    demo: 'h1 { color: gold; }\np { color: silver; }',
    html: '<h1>Gold</h1><p>Silver</p>',
    g: [
      r => {
        const c1 = r.of(['red', 'gold', 'lime', 'orange']);
        return {
          t: 'write',
          q: `Make every h2 ${c1}.`,
          c: '',
          html: '<h2>Look at me</h2>',
          sol: `h2 { color: ${c1}; }`,
          ok: c => new RegExp(`h2\\s*\\{\\s*color\\s*:\\s*${c1}\\s*;?\\s*\\}`).test(c),
          why: 'Who { what: how; }',
        };
      },
      r => ({
        t: 'fix',
        q: 'Only one of the two works. Why?',
        c: 'p {\n  color: gold\n  font-size: 30px;\n}',
        html: '<p>Text</p>',
        sol: 'p {\n  color: gold;\n  font-size: 30px;\n}',
        ok: c => /color\s*:\s*gold\s*;[\s\S]*font-size\s*:\s*30px/.test(c),
        why: 'The ; after gold was missing, so the browser read both lines as one.',
      }),
    ],
  },
  'css.color': {
    t: [
      'Colour changes the whole feeling of a page.',
      '`color` is the text, `background` is what is behind it. Names work (`gold`), and so do codes: `#ff8800` is red, green, blue, two signs each, from 00 to ff.',
      'Dark on dark cannot be read. Change both together.',
    ],
    demo: 'body { background: #14122b; color: white; }\nh1 { color: #ffd447; }',
    html: '<h1>Night</h1><p>Easy to read</p>',
    g: [
      r => ({
        t: 'write',
        q: 'Make the whole page black with white text. The whole page is called body.',
        c: '',
        html: '<p>Hello</p>',
        sol: 'body { background: black; color: white; }',
        ok: c =>
          /body\s*\{[^}]*background(-color)?\s*:\s*(black|#000(000)?)\b/i.test(c) &&
          /[{;\s]color\s*:\s*(white|#fff(fff)?)\b/i.test(c),
        why: 'background is behind, color is the text.',
      }),
      r => ({
        t: 'pick',
        q: 'Which colour is #ff0000?',
        a: ['red', 'green', 'blue'],
        why: 'The first two signs are red: ff is full. Green and blue are 00.',
      }),
    ],
  },
  'css.font': {
    t: [
      'Letters have a size, a shape and a weight.',
      '`font-size: 40px;` `font-family: system-ui;` `font-weight: bold;`. `px` are dots on the screen.',
      'A size needs its unit. `font-size: 40` does nothing, `font-size: 40px` works.',
    ],
    demo: 'h1 { font-size: 60px; font-family: system-ui; }',
    html: '<h1>Big</h1>',
    g: [
      r => {
        const n = r.n(30, 70);
        return {
          t: 'write',
          q: `Make the h1 exactly ${n} dots big.`,
          c: '',
          html: '<h1>Title</h1>',
          sol: `h1 { font-size: ${n}px; }`,
          ok: c => new RegExp(`h1\\s*\\{[^}]*font-size\\s*:\\s*${n}px`).test(c),
          why: 'Number and px, without a space.',
        };
      },
      r => {
        const n = r.n(20, 50);
        return {
          t: 'fix',
          q: 'The size does not change.',
          c: `p { font-size: ${n}; }`,
          html: '<p>Text</p>',
          sol: `p { font-size: ${n}px; }`,
          ok: c => /font-size\s*:\s*\d+(px|em|rem|vw)/.test(c),
          why: 'Without px the browser does not know what the number means, and skips it.',
        };
      },
    ],
  },
  'css.space': {
    t: [
      'Space makes things look calm and expensive.',
      '`padding` is space INSIDE the box, between its edge and the text. `margin` is space OUTSIDE, to its neighbours. `padding: 10px 30px;` is 10 above and below, 30 left and right.',
      'Think of a parcel: padding is the bubble wrap, margin is the gap to the next parcel.',
    ],
    demo: '.a { background: #ff7a59; padding: 30px; }\n.b { background: #4cc9f0; margin: 30px; }',
    html: '<div class="a">padding</div><div class="b">margin</div>',
    g: [
      r => {
        const n = r.n(10, 40);
        return {
          t: 'write',
          q: `Give the button ${n}px of room inside.`,
          c: '',
          html: '<button>Press</button>',
          sol: `button { padding: ${n}px; }`,
          ok: c => new RegExp(`button\\s*\\{[^}]*padding\\s*:\\s*${n}px`).test(c),
          why: 'Inside is padding.',
        };
      },
      r => ({
        t: 'pick',
        q: 'Two boxes touch each other. What do you add?',
        a: ['margin', 'padding', 'border'],
        why: 'The space between boxes is outside, so margin.',
      }),
    ],
  },
  'css.border': {
    t: [
      'Edges and corners give a box its character.',
      '`border: 3px solid gold;` is how thick, what kind, what colour. `border-radius: 20px;` rounds the corners. `50%` on a square makes a circle.',
      '`border` needs all three. Without `solid` you see nothing.',
    ],
    demo: 'div { width: 90px; height: 90px; background: gold; border: 6px solid tomato; border-radius: 50%; }',
    html: '<div></div>',
    g: [
      r => {
        const c1 = r.of(['gold', 'lime', 'tomato']);
        return {
          t: 'write',
          q: `Give the div a ${c1} line around it, 4px thick, and round corners.`,
          c: '',
          html: '<div>Card</div>',
          sol: `div { border: 4px solid ${c1}; border-radius: 16px; }`,
          ok: c =>
            new RegExp(`border\\s*:[^;}]*4px[^;}]*`).test(c) &&
            new RegExp(`border\\s*:[^;}]*solid`).test(c) &&
            new RegExp(`border\\s*:[^;}]*${c1}`).test(c) &&
            /border-radius\s*:\s*[1-9]/.test(c),
          why: 'Thick, kind, colour.',
        };
      },
      r => ({
        t: 'pick',
        q: 'A square with border-radius: 50% is...',
        a: ['a circle', 'half as big', 'see-through'],
        why: 'Each corner is rounded until it meets the next.',
      }),
    ],
  },
  'css.flex': {
    t: [
      'Normally boxes stand under each other. With flex they stand next to each other.',
      '`display: flex;` goes on the box AROUND them. `gap: 12px;` puts space between. `justify-content: center;` puts them in the middle.',
      'The mistake everybody makes: putting it on the children. It belongs on the parent.',
    ],
    demo: '.row { display: flex; gap: 12px; }\n.row div { background: #b6f24a; padding: 16px; }',
    html: '<div class="row"><div>1</div><div>2</div><div>3</div></div>',
    g: [
      r => {
        const n = r.n(8, 30);
        return {
          t: 'write',
          q: `The cards are in a box with class row. Put them next to each other, ${n}px apart.`,
          c: '',
          html: '<div class="row"><b>A</b><b>B</b></div>',
          sol: `.row { display: flex; gap: ${n}px; }`,
          ok: c =>
            new RegExp(`\\.row\\s*\\{[^}]*display\\s*:\\s*flex`).test(c) && new RegExp(`gap\\s*:\\s*${n}px`).test(c),
          why: 'On .row, the box around them.',
        };
      },
      r => ({
        t: 'pick',
        q: '<div class="team"><p>A</p><p>B</p></div> Who gets display: flex?',
        a: ['.team', 'p', 'body'],
        why: 'The box that holds the things you want in a row.',
      }),
    ],
  },
  'css.dotclass': {
    t: [
      'You do not want every `<p>` to look the same. You want these ones.',
      '`.card { }` is for everything with `class="card"`. `#score { }` is for the one with `id="score"`. Without a sign it means a tag.',
      '`card { }` without the dot looks for a tag called `<card>`, finds none, and nothing happens. No error either.',
    ],
    demo: '.hot { color: tomato; }\n#one { font-size: 40px; }',
    html: '<p class="hot">hot</p><p id="one">the one</p><p>normal</p>',
    g: [
      r => {
        const w = r.of(['card', 'enemy', 'bonus']);
        return {
          t: 'fix',
          q: `Everything with class="${w}" should be gold. Nothing happens.`,
          c: `${w} { color: gold; }`,
          html: `<p class="${w}">Gold?</p>`,
          sol: `.${w} { color: gold; }`,
          ok: c => new RegExp(`\\.${w}\\s*\\{[^}]*color\\s*:\\s*gold`).test(c),
          why: 'The dot means class.',
        };
      },
      r => {
        const w = r.of(['score', 'boss', 'title']);
        return {
          t: 'write',
          q: `Make the one thing with id="${w}" red.`,
          c: '',
          html: `<p id="${w}">Me</p><p>Not me</p>`,
          sol: `#${w} { color: red; }`,
          ok: c => new RegExp(`#${w}\\s*\\{[^}]*color\\s*:\\s*red`).test(c),
          why: '# means id.',
        };
      },
    ],
  },
  'css.hover': {
    t: [
      'A button that reacts feels alive.',
      '`button:hover { }` is how it looks while the mouse is on it. Write only what changes.',
      '`:hover` sticks to the name, without a space.',
    ],
    demo: 'button { background: gold; padding: 16px; }\nbutton:hover { background: tomato; }',
    html: '<button>Put the mouse on me</button>',
    g: [
      r => {
        const c1 = r.of(['lime', 'gold', 'tomato']);
        return {
          t: 'write',
          q: `Make links ${c1} while the mouse is on them. A link is a.`,
          c: '',
          html: '<a href="#">Link</a>',
          sol: `a:hover { color: ${c1}; }`,
          ok: c => new RegExp(`a:hover\\s*\\{[^}]*color\\s*:\\s*${c1}`).test(c),
          why: 'Who, :hover, and what changes.',
        };
      },
      r => ({
        t: 'fix',
        q: 'It never lights up.',
        c: 'button : hover { background: lime; }',
        html: '<button>Me</button>',
        sol: 'button:hover { background: lime; }',
        ok: c => /button:hover\s*\{/.test(c),
        why: 'No spaces around the colon.',
      }),
    ],
  },
  'css.trans': {
    t: [
      'Changes that jump feel cheap. Changes that glide feel good.',
      '`transition: .3s;` on the normal look. Now every change takes 0.3 seconds.',
      'Put it on the normal rule, not on `:hover`. Otherwise it glides in, but jumps back.',
    ],
    demo: 'button { background: gold; padding: 16px; transition: .4s; }\nbutton:hover { background: tomato; transform: scale(1.2); }',
    html: '<button>Hover</button>',
    g: [
      r => ({
        t: 'write',
        q: 'Make all changes of the button take half a second.',
        c: '',
        html: '<button>Me</button>',
        sol: 'button { transition: .5s; }',
        ok: c => /button\s*\{[^}]*transition\s*:[^;}]*(0?\.5s|500ms)/.test(c),
        why: '.5s is half a second.',
      }),
      r => ({
        t: 'pick',
        q: 'It glides in, but jumps back. Why?',
        a: ['transition is only on :hover', 'it is too fast', 'the colour is wrong'],
        why: 'When the mouse leaves, the :hover rule is gone, and its transition too.',
      }),
    ],
  },
  'css.grid': {
    t: [
      'For rows AND columns, like a chess board or a photo wall, there is grid.',
      '`display: grid;` `grid-template-columns: repeat(3, 1fr);` gives three equal columns. `1fr` is one share of the space.',
      'Like flex, it goes on the box around the things.',
    ],
    demo: '.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n.g b { background: #4cc9f0; padding: 14px; }',
    html: '<div class="g"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b></div>',
    g: [
      r => {
        const n = r.n(2, 5);
        return {
          t: 'write',
          q: `Give .board ${n} equal columns.`,
          c: '',
          html: '<div class="board"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b></div>',
          sol: `.board { display: grid; grid-template-columns: repeat(${n}, 1fr); }`,
          ok: c =>
            /\.board\s*\{[^}]*display\s*:\s*grid/.test(c) &&
            (new RegExp(`repeat\\(\\s*${n}\\s*,\\s*1fr`).test(c) ||
              new RegExp(`columns\\s*:\\s*(1fr\\s*){${n}}[;}]`).test(c)),
          why: `repeat(${n}, 1fr) saves you from writing 1fr ${n} times.`,
        };
      },
    ],
  },
  // ---------------------------------------------------------------- JavaScript
  'js.log': {
    t: [
      'JavaScript makes pages do things. It runs in the browser.',
      '`console.log("hi")` is its print. People do not see it, only you do, in the console.',
      'It is your best friend when something does not work: show the value and look.',
    ],
    demo: 'console.log("Level", 3);\nconsole.log(2 + 3);',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `console.log("${a}" + ${b});`,
          a: `${a}${b}`,
          why: 'Unlike Python it does not crash. JavaScript glues them together as text.',
        };
      },
      r => ({
        t: 'write',
        q: 'Python: print("Ready"). Now in JavaScript.',
        c: '',
        sol: 'console.log("Ready");',
        ok: (c, o) => o.trim() === 'Ready',
        why: 'print is called console.log here.',
      }),
    ],
  },
  'js.let': {
    t: [
      'The same as names in Python, but you say it when you make one.',
      '`let score = 0;` can change later. `const max = 10;` never changes. The next time you write only `score = 5;` without `let`.',
      'Write `let` twice for the same name, and it stops with an error.',
    ],
    demo: 'let score = 0;\nscore += 5;\nconst max = 10;\nconsole.log(score, max);',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `let x = ${a};\nx = x * 2;\nx++;\nconsole.log(x);`,
          a: `${a * 2 + 1}`,
          why: 'x++ is short for x += 1.',
        };
      },
      r => {
        const a = r.n(1, 9);
        return {
          t: 'fix',
          q: 'It stops with an error at the second line.',
          c: `const lives = ${a};\nlives -= 1;\nconsole.log(lives);`,
          sol: `let lives = ${a};\nlives -= 1;\nconsole.log(lives);`,
          ok: (c, o) => o.trim() === `${a - 1}`,
          why: 'const can never change. let can.',
        };
      },
      r => {
        const a = r.n(10, 90);
        return {
          t: 'write',
          q: `Python: coins = ${a}, then coins += 5, then print(coins). Now in JavaScript.`,
          c: '',
          sol: `let coins = ${a};\ncoins += 5;\nconsole.log(coins);`,
          ok: (c, o) => o.trim() === `${a + 5}` && /let\s+coins/.test(c),
          why: 'let only the first time.',
        };
      },
    ],
  },
  'js.func': {
    t: [
      '`def` in Python, `function` here.',
      '`function hi(name) { ... }`. The `{ }` do what the colon and the spaces do in Python: they say what belongs to it. A short form: `const hi = (name) => { ... };`',
      'Spaces do not count for JavaScript. But write them anyway, for your eyes.',
    ],
    demo: 'function double(n) {\n  return n * 2;\n}\nconsole.log(double(4));\nconst add = (a, b) => a + b;\nconsole.log(add(2, 3));',
    g: [
      r => {
        const a = r.n(2, 9),
          b = r.n(1, 5);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `const f = (x) => x - ${b};\nconsole.log(f(f(${a + 10})));`,
          a: `${a + 10 - 2 * b}`,
          why: '=> without { } gives the value back by itself.',
        };
      },
      r => {
        const a = r.n(2, 9);
        return {
          t: 'write',
          q: `Python: def triple(n): return n * 3. Now in JavaScript, and show triple(${a}).`,
          c: '',
          sol: `function triple(n) {\n  return n * 3;\n}\nconsole.log(triple(${a}));`,
          ok: (c, o) => o.trim() === `${a * 3}` && /triple/.test(c) && /function|=>/.test(c),
          why: '{ } instead of colon and spaces.',
        };
      },
    ],
  },
  'js.find': {
    t: [
      'To change something on the page, you first need to get hold of it.',
      '`const go = document.querySelector("#go");` finds the thing with `id="go"`. It uses the same signs as CSS: `#` for id, `.` for class.',
      'If it finds nothing, you get `null`, and the next line stops with an error. Most often the `#` is missing.',
    ],
    demo: 'const t = document.querySelector("#title");\nconsole.log(t.textContent);',
    html: '<h1 id="title">Hello</h1>',
    g: [
      r => {
        const w = r.of(['score', 'start', 'hero']);
        return {
          t: 'write',
          q: `Find the thing with id="${w}", call it box, and show its text in the console.`,
          c: '',
          html: `<p id="${w}">42</p>`,
          sol: `const box = document.querySelector("#${w}");\nconsole.log(box.textContent);`,
          ok: (c, o) => o.trim() === '42' && /querySelector|getElementById/.test(c),
          why: '# for id, then .textContent for what is in it.',
        };
      },
      r => {
        const w = r.of(['score', 'start', 'hero']);
        return {
          t: 'fix',
          q: 'It finds nothing.',
          c: `const x = document.querySelector("${w}");\nconsole.log(x.textContent);`,
          html: `<p id="${w}">Found</p>`,
          sol: `const x = document.querySelector("#${w}");\nconsole.log(x.textContent);`,
          ok: (c, o) => o.trim() === 'Found',
          why: `"${w}" looks for a tag <${w}>. "#${w}" looks for the id.`,
        };
      },
    ],
  },
  'js.text': {
    t: [
      'Now you can write on your page while it runs.',
      '`title.textContent = "New";` puts new words in. Reading works too: `title.textContent`.',
      'You must find the thing first. And it takes text away before it puts the new one in; use `+=` to add.',
    ],
    demo: 'const t = document.querySelector("#t");\nt.textContent = "Changed!";\nconsole.log(t.textContent);',
    html: '<h1 id="t">Old</h1>',
    g: [
      r => {
        const a = r.n(10, 99);
        return {
          t: 'write',
          q: `Make the thing with id="score" say ${a}.`,
          c: '',
          html: '<p id="score">0</p>',
          after: '#score',
          sol: `document.querySelector("#score").textContent = ${a};`,
          ok: (c, o, d) => d === `${a}`,
          why: 'Find it, dot, textContent, = and the new text.',
        };
      },
    ],
  },
  'js.click': {
    t: [
      'A program in Python runs from top to bottom. A page waits, and reacts.',
      '`go.addEventListener("click", () => { ... });` means: whenever go is clicked, do this. It can happen once, or a thousand times.',
      'Give it the function, do not call it: `"click", hi`. With `hi()` it would run at once, and never again.',
    ],
    demo: 'let n = 0;\nconst go = document.querySelector("#go");\ngo.addEventListener("click", () => {\n  n += 1;\n  console.log("clicks:", n);\n});\ngo.click();\ngo.click();',
    html: '<button id="go">Go</button>',
    g: [
      r => ({
        t: 'write',
        q: 'When #go is clicked, show boom in the console.',
        c: 'const go = document.querySelector("#go");\n',
        html: '<button id="go">Go</button>',
        click: '#go',
        sol: 'const go = document.querySelector("#go");\ngo.addEventListener("click", () => {\n  console.log("boom");\n});',
        ok: (c, o) => o.trim() === 'boom',
        why: 'I pressed it once for you, and it said boom once.',
      }),
      r => ({
        t: 'fix',
        q: 'It says hi at once, but not when you click.',
        c: 'const go = document.querySelector("#go");\nfunction hi() { console.log("hi"); }\ngo.addEventListener("click", hi());',
        html: '<button id="go">Go</button>',
        click: '#go',
        before: true,
        sol: 'const go = document.querySelector("#go");\nfunction hi() { console.log("hi"); }\ngo.addEventListener("click", hi);',
        ok: (c, o) => o.trim() === 'hi' && !/hi\(\)\s*\)/.test(c),
        why: 'hi is the function. hi() runs it right now.',
      }),
    ],
  },
  'js.jif': {
    t: [
      'The same idea as in Python, in other clothes.',
      '`if (score === 10) { ... } else { ... }`. The question goes in ( ), the lines in `{ }`. `elif` is written `else if`.',
      'Use `===` to compare. One = puts a value in, and here it does not even complain!',
    ],
    demo: 'const x = 7;\nif (x > 9) {\n  console.log("big");\n} else if (x > 5) {\n  console.log("middle");\n} else {\n  console.log("small");\n}',
    g: [
      r => {
        const a = r.n(1, 9);
        return {
          t: 'type',
          q: 'Careful! What does this show?',
          c: `let x = ${a};\nif (x = 0) {\n  console.log("yes");\n}\nconsole.log(x);`,
          a: '0',
          why: 'One = put 0 into x. That is the most famous mistake in JavaScript.',
        };
      },
      r => {
        const a = r.n(5, 30);
        return {
          t: 'write',
          q: 'Python: if age >= 13: print("teen"), else: print("kid"). Now in JavaScript.',
          c: `const age = ${a};\n`,
          sol: `const age = ${a};\nif (age >= 13) {\n  console.log("teen");\n} else {\n  console.log("kid");\n}`,
          ok: (c, o) => o.trim() === (a >= 13 ? 'teen' : 'kid') && /if\s*\(/.test(c),
          why: '( ) around the question, { } around the lines.',
        };
      },
    ],
  },
  'js.arr': {
    t: [
      'A list from Python is called an array here.',
      '`const bag = ["map"];` `bag.push("key");` `bag[0]` is the first. `bag.length` says how many, without ( ).',
      '`push` instead of `append`, `.length` instead of `len()`.',
    ],
    demo: 'const bag = ["map"];\nbag.push("key");\nconsole.log(bag.length, bag[1]);',
    g: [
      r => {
        const l = r.some(PETS, 3);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `const p = ["${l.join('", "')}"];\nconsole.log(p[p.length - 1]);`,
          a: l[2],
          why: 'Three things, so the last is number 2: length minus 1.',
        };
      },
      r => {
        const l = r.some(THINGS, 2);
        return {
          t: 'write',
          q: `Make an array bag with ${l[0]}, add ${l[1]}, and show how many there are.`,
          c: '',
          sol: `const bag = ["${l[0]}"];\nbag.push("${l[1]}");\nconsole.log(bag.length);`,
          ok: (c, o) => o.trim() === '2' && /push/.test(c),
          why: 'push adds, .length counts.',
        };
      },
    ],
  },
  'js.jfor': {
    t: [
      '`for name in names`, but with OF.',
      '`for (const name of names) { ... }` gives you each thing. To count: `for (let i = 0; i < 5; i++) { ... }`: start; go on while; after each round.',
      '`for ... in` exists too, but gives you the numbers. Use `of`.',
    ],
    demo: 'for (const pet of ["cat", "owl"]) {\n  console.log(pet);\n}\nfor (let i = 0; i < 3; i++) {\n  console.log(i);\n}',
    g: [
      r => {
        const l = r.some([1, 2, 3, 4, 5, 6], 3);
        return {
          t: 'type',
          q: 'What does this show?',
          c: `let sum = 0;\nfor (const n of [${l.join(', ')}]) {\n  sum += n;\n}\nconsole.log(sum);`,
          a: `${l.reduce((a, b) => a + b)}`,
          why: 'The same as in Python: each round adds the next one.',
        };
      },
      r => {
        const l = r.some(PEOPLE, 3);
        return {
          t: 'write',
          q: 'Show every name, one by one, with a loop.',
          c: `const team = ["${l.join('", "')}"];\n`,
          sol: `const team = ["${l.join('", "')}"];\nfor (const n of team) {\n  console.log(n);\n}`,
          ok: (c, o) => lines(o).join() === l.join() && /for\s*\(|forEach/.test(c),
          why: 'of gives the things, in gives the numbers.',
        };
      },
    ],
  },
  'js.tpl': {
    t: [
      'The f-string of JavaScript.',
      '```You have ${score} points```. Backticks instead of quotes, and a `$` before the `{ }`. No f.',
      'With normal quotes nothing is filled in, and people see `${score}`.',
    ],
    demo: 'const n = 3;\nconsole.log(`${n} lives, soon ${n - 1}`);',
    g: [
      r => {
        const a = r.n(2, 9);
        return {
          t: 'fix',
          q: 'It really shows ${lives}.',
          c: `const lives = ${a};\nconsole.log("You have \${lives} lives");`,
          sol: `const lives = ${a};\nconsole.log(\`You have \${lives} lives\`);`,
          ok: (c, o) => o.trim() === `You have ${a} lives` && /\$\{/.test(c),
          why: 'Backticks. On a Mac keyboard they are next to the left Shift, or top left.',
        };
      },
      r => {
        const n = r.of(PEOPLE);
        return {
          t: 'write',
          q: 'Python: print(f"Hi {name}!"). Now in JavaScript.',
          c: `const name = "${n}";\n`,
          sol: `const name = "${n}";\nconsole.log(\`Hi \${name}!\`);`,
          ok: (c, o) => o.trim() === `Hi ${n}!` && /`/.test(c),
          why: 'Backticks and ${ }.',
        };
      },
    ],
  },
  'js.style': {
    t: [
      'CSS sets the look at the start. JavaScript can change it while the page runs.',
      '`box.style.background = "gold";`. A - becomes a big letter: `background-color` is `backgroundColor`.',
      'For bigger changes, make a class in CSS and switch it on: `box.classList.add("hot")`.',
    ],
    demo: 'const b = document.querySelector("#b");\nb.style.background = "gold";\nb.style.fontSize = "40px";\nconsole.log(b.style.fontSize);',
    html: '<p id="b">Me</p>',
    g: [
      r => {
        const c1 = r.of(['red', 'gold', 'lime']);
        return {
          t: 'write',
          q: `Make the text of #b ${c1}, with JavaScript.`,
          c: 'const b = document.querySelector("#b");\n',
          html: '<p id="b">Me</p>',
          after: '#b',
          css: 'color',
          sol: `const b = document.querySelector("#b");\nb.style.color = "${c1}";`,
          ok: (c, o, d) => d === c1,
          why: '.style. and then the CSS word.',
        };
      },
      r => ({
        t: 'pick',
        q: 'font-size in JavaScript is...',
        a: ['style.fontSize', 'style.font-size', 'style.font_size'],
        why: 'A - would mean minus.',
      }),
    ],
  },
  'js.timer': {
    t: [
      'Games need time that runs.',
      '`setInterval(tick, 1000)` runs tick every second. `setTimeout(tick, 1000)` runs it once, after a second. 1000 is one second.',
      'Keep what it gives you: `const t = setInterval(...)`. `clearInterval(t)` stops it.',
    ],
    demo: 'let n = 3;\nconst t = setInterval(() => {\n  console.log(n);\n  n -= 1;\n  if (n === 0) clearInterval(t);\n}, 100);',
    g: [
      r => ({
        t: 'write',
        q: 'After a tenth of a second, show go in the console. Once.',
        c: '',
        wait: 350,
        sol: 'setTimeout(() => {\n  console.log("go");\n}, 100);',
        ok: (c, o) => o.trim() === 'go' && /setTimeout|setInterval/.test(c),
        why: '1000 is a second, so a tenth is 100. Once is setTimeout.',
      }),
      r => ({
        t: 'pick',
        q: 'setInterval(tick, 250) runs tick...',
        a: ['4 times a second', 'every 250 seconds', '250 times'],
        why: '1000 / 250 = 4.',
      }),
    ],
  },
};
const ALIAS = { 'html.rule': 'css.rule' };
if (typeof module !== 'undefined') module.exports = { TEACH, R };
