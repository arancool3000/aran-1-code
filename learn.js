// What the app teaches. Stars: one idea each. How a star is earned: seen (typed), used (it ran), known (a question answered later).
// id | name | what it does | like in Python (or a tip) | example | question | right | wrong | wrong
const STARS = {
  py: `
print|print|shows something on the screen|the first tool of every program|print("hi")|What does print("2"+"2") show?|22|4|an error
var|a name for a value|keeps a value under a name, so that you can use it again|\`=\` means "put this into", not "is equal"|score = 10|After x = 5 and x = 7, what is x?|7|5|12
fstring|f-string|puts values into the middle of a text|the \`f\` goes before the quotes, the names go in \`{ }\`|f"You have {score} points"|What does f"{2+3}" give?|5|2+3|{2+3}
input|input|waits until somebody types something|it always gives text, even when a number was typed|name = input("Name? ")|Somebody types 5 at x = input(). What is x?|the text "5"|the number 5|nothing
num|int()|turns text into a number|\`int("5")\` is 5, \`int("cat")\` is an error|age = int(input("Age? "))|What is int("3") + 1?|4|31|an error
if|if / else|does something only when it is true|\`=\` puts in, \`==\` compares|if score > 9:|Which one asks if x is 3?|x == 3|x = 3|x is = 3
elif|elif|asks the next question when the first was no|only the first true one runs|elif score > 5:|x is 10. if x>5: A, elif x>8: B. What runs?|only A|only B|A and B
for|for|does the lines under it once for each thing|you get the thing itself, no counting needed|for name in names:|How often does "for i in range(3)" repeat?|3 times|2 times|4 times
while|while|repeats as long as it stays true|something inside must change, or it never stops|while lives > 0:|x = 5, while x > 0: x -= 1. What is x at the end?|0|1|it never ends
break|break|jumps out of a loop at once|\`continue\` skips to the next round instead|if guess == secret: break|What does break stop?|the loop it is in|the whole program|the if
list|list|keeps many things in order under one name|the first one has number 0|bag = ["sword", "map"]|bag = ["a","b","c"]. What is bag[1]?|b|a|c
append|append|adds one thing to the end of a list|\`bag.append(x)\` changes the bag itself|bag.append("key")|a = [1], a.append(2). What is a?|[1, 2]|[2, 1]|3
dict|dictionary|looks things up by a name instead of a number|like a real dictionary: word, then meaning|price = {"tea": 2}|d = {"a": 1}. What is d["a"]?|1|a|an error
def|function|gives a piece of code a name, so that you can use it again and again|nothing happens until you call it with \`( )\`|def attack(power):|You wrote def hi(): but nothing happens. Why?|it was never called|def is spelled wrong|it needs a number
return|return|hands an answer back out of a function|\`print\` shows it, \`return\` gives it to your code|return power * 2|def f(x): return x+1. What is f(f(1))?|3|2|4
import|import|brings in tools that somebody already wrote|\`random\`, \`time\` and \`math\` are already on your Mac|import random|What does random.choice(["a","b"]) give?|a or b, by chance|both|always a
try|try / except|tries something, and has a plan for when it fails|name the error you expect: \`except ValueError\`|try:|When do the lines under except run?|only when it went wrong|always|never
slice|slice|takes a piece out of a text or a list|the start counts, the end does not|word[0:3]|What is "python"[0:2]?|py|pyt|yt
comp|list in one line|builds a whole new list from an old one|read it from the middle: for each x, give \`x*2\`|[x * 2 for x in numbers]|What is [x+1 for x in [1,2]]?|[2, 3]|[1, 2, 1]|3
enumerate|enumerate|gives you the number and the thing together|no more \`range(len(...))\`|for i, name in enumerate(names):|What is the first number enumerate gives?|0|1|the length
with|with open|opens a file and closes it again by itself|\`"r"\` reads, \`"w"\` starts it new, \`"a"\` adds|with open("notes.txt") as f:|What does open("a.txt", "w") do to an old a.txt?|empties it|adds to the end|nothing
class|class|a plan for making many things of the same kind|\`self\` is "this one here"|class Monster:|In a class, what is self?|the one it is about right now|the class itself|a new copy`,
  html: `
tag|tag|marks what a piece of text is|what opens with \`<b>\` must close with \`</b>\`|<b>loud</b>|How do you close <b>?|</b>|<b/>|<end b>
h1|heading|a big title. \`<h1>\` is the biggest, \`<h6>\` the smallest|use one \`<h1>\` on a page|<h1>My page</h1>|Which one is bigger?|<h2>|<h4>|both the same
p|paragraph|a piece of text with space around it|new lines in your code do not count, \`<p>\` does|<p>Hello!</p>|You press Enter five times inside a <p>. What do you see?|one space|five new lines|an error
a|link|text you can click to go somewhere|\`href\` says where to|<a href="https://kindlehub.pro">Go</a>|What goes in href?|the address|the text you see|the colour
img|picture|shows a picture. It has no closing tag|\`alt\` says what it is, for people who cannot see it|<img src="cat.png" alt="My cat">|What is alt for?|the words when it cannot be seen|the size|a second picture
ul|list|a list with dots. Each thing goes in \`<li>\`|\`<ol>\` gives numbers instead|<ul><li>Tea</li></ul>|Which tag is one thing in a list?|<li>|<ul>|<list>
button|button|something to press|it does nothing until JavaScript listens to it|<button id="go">Go</button>|What does a button do without JavaScript?|nothing|opens a page|closes the page
input|input box|a box to type in|in Python: \`input()\`. Here it stays on the page|<input id="name" placeholder="Name">|What is placeholder?|the grey hint in the box|the typed text|the box's name
div|div|an invisible box that keeps things together|like a function: it groups things so that you can handle them at once|<div class="card">...</div>|What do you see of an empty <div>?|nothing|a grey box|a line
class|class and id|names for pieces, so that CSS and JavaScript can find them|\`id\`: only one has it. \`class\`: many can share it|<div class="card" id="first">|Ten cards need the same look. What do you use?|class|id|ten ids`,
  css: `
rule|rule|says who it is for, and what they look like|like a dictionary: \`{name: value;}\`|h1 { color: gold; }|In h1 { color: red; }, what is h1?|who it is for|the colour|a name you made up
color|colour|the colour of the text. \`background\` is behind it|\`gold\`, \`#ff8800\` and \`rgb(255,136,0)\` all work|color: gold;|What colours the space behind the text?|background|color|behind
font|text size and font|how the letters look|\`px\` is dots on the screen|font-size: 40px;|What makes letters bigger?|font-size|text-big|size
space|padding and margin|\`padding\` is space inside the box, \`margin\` is space outside|think of a parcel: padding is the bubble wrap|padding: 20px;|Your text touches its box's edge. What do you add?|padding|margin|border
border|border and round corners|a line around, and how round the corners are|\`border-radius: 50%\` makes a circle of a square|border-radius: 20px;|What makes round corners?|border-radius|corner|border: round
flex|flex|puts the things inside next to each other|goes on the box around them, not on the things|display: flex; gap: 12px;|Three cards should be side by side. Where does display: flex go?|on the box around them|on each card|on the page's title
dotclass|.class|picks everything with that class|\`.card\` is a class, \`#first\` is an id|.card { background: #222; }|How do you pick class="card"?|.card|#card|card
hover|:hover|how it looks while the mouse is on it|add \`transition\` to make it smooth|button:hover { background: lime; }|When does button:hover count?|while the mouse is over it|after a click|always
trans|transition|makes a change glide instead of jump|goes on the normal look, not on \`:hover\`|transition: .3s;|What does transition: .3s do?|changes take 0.3 seconds|waits 0.3 seconds|repeats 0.3 times
grid|grid|puts things in rows and columns|\`repeat(3, 1fr)\` is three equal columns|display: grid;|What is 1fr?|one equal share|one pixel|one frame`,
  js: `
log|console.log|shows something in the console|Python: \`print()\`|console.log("hi");|What is print("hi") in JavaScript?|console.log("hi")|print("hi")|echo "hi"
let|let and const|a name for a value|Python: \`x = 5\`. \`const\` can never be changed|let score = 0;|Which name can change later?|let|const|both
func|function|gives a piece of code a name|Python: \`def hi():\`, here \`{ }\` instead of a colon and spaces|function hi() { }|What does { } replace from Python?|the colon and the spaces|the brackets ( )|the name
find|find a piece of the page|gets something from the page, to read or change it|\`#id\` and \`.class\`, just as in CSS|document.querySelector("#go")|What does querySelector("#go") find?|the thing with id="go"|the word go|every button
text|change text|writes new text into a piece of the page|like \`print\`, but it lands on the page|title.textContent = "Hi";|What changes the words of a heading?|textContent|print|innerWord
click|react to a click|runs your code each time it is pressed|you give it a function, without calling it|go.addEventListener("click", hi);|Why hi and not hi() there?|it should run later, not now|hi() is spelled wrong|there is no difference
jif|if|does something only when it is true|Python: \`if x == 3:\`, here: \`if (x === 3) { }\`|if (score > 9) { }|How do you compare in JavaScript?|===|=|is
arr|array|keeps many things in order|Python's list. \`append\` is called \`push\`|bag.push("key");|What is Python's append here?|push|add|append
jfor|for...of|once for each thing|Python: \`for x in bag:\`|for (const x of bag) { }|for x in bag: is...|for (const x of bag)|for (x in range bag)|foreach bag x
tpl|\`text \${x}\`|puts values into the middle of a text|Python: \`f"You have {score}"\`|\`You have \${score}\`|What are the quotes around it?|backticks \`|normal quotes "|brackets [ ]
style|change the look|changes CSS from JavaScript|\`background-color\` becomes \`backgroundColor\`|box.style.background = "gold";|What does box.style.color = "red" do?|makes its text red|makes a new box|nothing
timer|timer|does something later, or again and again|\`1000\` is one second|setInterval(tick, 1000);|setInterval(tick, 500) runs tick...|twice a second|every 500 seconds|once`,
};
for (const l in STARS)
  STARS[l] = STARS[l]
    .trim()
    .split('\n')
    .map(x => {
      const p = x.split('|');
      if (p.length !== 9 && l !== 'js') console.error('star', x);
      return { id: p[0], lang: l, name: p[1], what: p[2], like: p[3], ex: p[4], q: p[5], a: p.slice(6) };
    });

// How the app sees that an idea is used
const SEEN = {
  py: {
    print: /\bprint\s*\(/,
    var: /^\s*[a-z_]\w*\s*=[^=]/im,
    fstring: /\bf["'][^"'\n]*\{/,
    input: /\binput\s*\(/,
    num: /\b(int|float)\s*\(/,
    if: /^\s*if\b.+:/m,
    elif: /^\s*elif\b.+:/m,
    for: /^\s*for\s+\w.*\bin\b.+:/m,
    while: /^\s*while\b.+:/m,
    break: /^\s*(break|continue)\b|:\s*break\b/m,
    list: /=\s*\[(?![^\]\n]*\bfor\b)/,
    append: /\.append\s*\(/,
    dict: /=\s*\{\s*("|'|\d|\}|$)/m,
    def: /^\s*def\s+\w+\s*\(.*\).*:/m,
    return: /^\s*return\b/m,
    import: /^\s*(import|from)\s+\w/m,
    try: /^\s*except\b.*:/m,
    slice: /\w\[[^\]\n]*:[^\]\n]*\]/,
    comp: /\[[^\[\]\n]+\bfor\b[^\[\]\n]+\bin\b[^\]\n]+\]/,
    enumerate: /\benumerate\s*\(/,
    with: /^\s*with\s+open\b/m,
    class: /^\s*class\s+\w+.*:/m,
  },
  html: {
    tag: /<(\w+)[^>]*>[^<]*<\/\1>/,
    h1: /<h[1-6][^>]*>[^<]+<\/h/i,
    p: /<p[^>]*>[^<]+/i,
    a: /<a\s[^>]*href=["'][^"']+["'][^>]*>[^<]+/i,
    img: /<img\s[^>]*src=["'][^"']+/i,
    ul: /<[uo]l[^>]*>\s*<li[^>]*>[^<]+/i,
    button: /<button[^>]*>[^<]+<\/button/i,
    input: /<(input|textarea)\b[^>]*>/i,
    div: /<(div|section|main|header|footer)\b[^>]*>\s*\S/i,
    class: /<\w+[^>]*\s(class|id)=["'][^"']+["']/i,
  },
  css: {
    rule: /[\w.#*][^{}]*\{\s*[\w-]+\s*:\s*[^;{}]+;?/,
    color: /\b(color|background(-color)?)\s*:\s*[^;\s]/,
    font: /\bfont(-size|-family|-weight)?\s*:\s*[^;\s]/,
    space: /\b(padding|margin)[\w-]*\s*:\s*[^;\s]/,
    border: /\bborder(-radius)?\s*:\s*[^;\s]/,
    flex: /display\s*:\s*flex/,
    dotclass: /\.[a-z][\w-]*[^{};]*\{[^}]*:/i,
    hover: /:hover\s*\{[^}]*:/,
    trans: /\btransition\s*:\s*[^;\s]/,
    grid: /display\s*:\s*grid/,
  },
  js: {
    log: /console\.log\s*\(/,
    let: /\b(let|const)\s+[\w{[]+[^=\n]*=/,
    func: /\bfunction\s+\w+\s*\(|=\s*\(?[\w, ]*\)?\s*=>/,
    find: /querySelector(All)?\s*\(|getElementById\s*\(/,
    text: /\.(textContent|innerText|innerHTML)\s*\+?=/,
    click: /addEventListener\s*\(\s*["'`]\w+|\.onclick\s*=/,
    jif: /\bif\s*\(.+\)/,
    arr: /=\s*\[|\.push\s*\(/,
    jfor: /\bfor\s*\(\s*(const|let)\s+\w+\s+of\b|\.forEach\s*\(/,
    tpl: /`[^`]*\$\{/,
    style: /\.style\.\w+\s*=|classList\./,
    timer: /\bset(Interval|Timeout)\s*\(/,
  },
};

// Two real projects, built one small step at a time. A step sees by itself when it is done. t: lang, star, what to make happen, nudge, shape with gaps, the answer
const QUESTS = {
  page: {
    name: 'My first website',
    file: 'my-page.html',
    lang: 'html',
    about: 'HTML, CSS and JavaScript from zero. You end with a clicking game on your own page.',
    start: '',
    steps: [
      [
        'h1',
        'Give your page a big title. Anything you like.',
        'A tag opens with `< >` and closes with `</ >`. The biggest title is called `h1`.',
        '<__>My page</__>',
        '<h1>My page</h1>',
        d => {
          const h = d.querySelector('h1');
          return h && h.textContent.trim();
        },
      ],
      [
        'p',
        'Say something about yourself under the title.',
        'Text goes in a paragraph. Its tag is just one letter: p.',
        '<__>I am ...</__>',
        '<p>I like building things.</p>',
        d => [...d.querySelectorAll('p')].some(p => p.textContent.trim().length > 3),
      ],
      [
        'ul',
        'List three things you like.',
        'One tag for the whole list (`ul`), one inside it for each thing (`li`).',
        '<ul>\n  <__>...</__>\n  <__>...</__>\n  <__>...</__>\n</ul>',
        '<ul>\n  <li>Games</li>\n  <li>Robots</li>\n  <li>Pizza</li>\n</ul>',
        d => [...d.querySelectorAll('ul li,ol li')].filter(x => x.textContent.trim()).length >= 3,
      ],
      [
        'rule',
        'Time for colour! Turn the title gold.',
        'CSS lives in a `<style>` tag. First who it is for, then `{ what: value; }`',
        '<style>\n__ { color: ____; }\n</style>',
        '<style>\nh1 { color: gold; }\n</style>',
        (d, c) => /h1[^{}]*\{[^}]*color\s*:\s*[^;\s}]+/.test(c),
      ],
      [
        'color',
        'Make the whole page dark, with light text.',
        'The whole page is called `body`. Behind the text is `background`, the text itself is `color`.',
        '____ { background: #111; color: _____; }',
        'body { background: #111; color: white; }',
        (d, c) => /body[^{}]*\{[^}]*background[^}]*\}/.test(c) && /body[^{}]*\{[^}]*[;{\s]color\s*:/.test(c),
      ],
      [
        'font',
        'Pick a nicer font and make the title huge.',
        '`font-family: system-ui;` looks modern. `font-size` takes px.',
        'h1 { color: gold; font-size: __px; }',
        'h1 { color: gold; font-size: 64px; }',
        (d, c) => /font-size\s*:\s*\d/.test(c),
      ],
      [
        'button',
        'Add a button. It will be a game soon.',
        'The tag is called button. Give it a name with `id="go"`, so that we can find it later.',
        '<button id="__">...</button>',
        '<button id="go">Click me!</button>',
        d => d.querySelector('button#go'),
      ],
      [
        'space',
        'That button is ugly. Give it room and round corners.',
        'Room inside is `padding`. Round corners are `border-radius`.',
        'button { padding: __px __px; border-radius: __px; }',
        'button { padding: 16px 32px; border-radius: 20px; font-size: 24px; }',
        (d, c) => /button[^{}]*\{[^}]*padding/.test(c) && /button[^{}]*\{[^}]*border-radius/.test(c),
      ],
      [
        'hover',
        'Make the button light up when the mouse is on it.',
        'Write `button:hover` as a new rule, next to the old one.',
        'button:_____ { background: ____; }',
        'button:hover { background: lime; }',
        (d, c) => /button:hover\s*\{[^}]*:/.test(c),
      ],
      [
        'let',
        'JavaScript now! Remember a score that starts at 0.',
        'JavaScript lives in a `<script>` tag at the bottom. In Python you would write `score = 0`. Here it needs the word `let`.',
        '<script>\n___ score = 0;\n</script>',
        '<script>\nlet score = 0;\n</script>',
        (d, c, j) => /\b(let|var)\s+score\s*=\s*0/.test(j),
      ],
      [
        'find',
        'Get hold of your button from JavaScript.',
        '`document.querySelector` finds things like CSS does. # is for an id.',
        'const button = document.querySelector("___");',
        'const button = document.querySelector("#go");',
        (d, c, j) => /querySelector\(\s*["'`]#go|getElementById\(\s*["'`]go/.test(j),
      ],
      [
        'click',
        'Count every click, and show the score on the button.',
        '`addEventListener` takes `"click"` and a function. In the function: score up by one, then change `textContent`.',
        'button.addEventListener("_____", () => {\n  score += __;\n  button.textContent = ____;\n});',
        'button.addEventListener("click", () => {\n  score += 1;\n  button.textContent = score;\n});',
        (d, c, j) =>
          /addEventListener\(\s*["'`]click|onclick/.test(j) &&
          /score\s*(\+=\s*\d|\+\+|=\s*score\s*\+)/.test(j) &&
          /textContent|innerText|innerHTML/.test(j),
      ],
      [
        'tpl',
        'Make it say "You have 5 points", with the real number.',
        "It is Python's f-string with other clothes: `backticks` and ${score}.",
        'button.textContent = `You have ${_____} points`;',
        'button.textContent = `You have ${score} points`;',
        (d, c, j) => /`[^`]*\$\{\s*score\s*\}[^`]*`/.test(j),
      ],
      [
        'jif',
        'A surprise at 10 points: change the title.',
        'if needs ( ) here, and { } instead of the colon. `===` compares.',
        'if (score === __) {\n  document.querySelector("h1").textContent = "___";\n}',
        'if (score === 10) {\n  document.querySelector("h1").textContent = "Unstoppable!";\n}',
        (d, c, j) => /if\s*\([^)]*score[^)]*\)\s*\{?[\s\S]*(textContent|innerText|style)/.test(j),
      ],
      [
        'timer',
        'Last one: take a point away every second. Now it is a real game!',
        '`setInterval(what, 1000)` does something each second. Give it a function, as you did for the click.',
        'setInterval(() => {\n  score -= __;\n  button.textContent = `You have ${score} points`;\n}, ____);',
        'setInterval(() => {\n  score -= 1;\n  button.textContent = `You have ${score} points`;\n}, 1000);',
        (d, c, j) => /setInterval\s*\(/.test(j) && /score\s*(-=|--|=\s*score\s*-)/.test(j),
      ],
    ],
  },
  battle: {
    name: 'Monster battle',
    file: 'battle.py',
    lang: 'py',
    about: 'Python, from what you know to the next level. You end with a fighting game in the console.',
    start: '',
    steps: [
      [
        'var',
        'Your hero needs a name and 20 health. Then show them.',
        'Two names with values (hero and health), then `print` an `f-string`.',
        'hero = "___"\nhealth = __\nprint(f"{____} has {______} health")',
        'hero = "Aran"\nhealth = 20\nprint(f"{hero} has {health} health")',
        (c, o) => /health\s*=\s*\d+/.test(c) && /20/.test(o),
      ],
      [
        'import',
        'Dice! Hit the monster with a random number from 1 to 6.',
        '`import random` at the top. `random.randint(1, 6)` throws the dice.',
        'import ______\nhit = random._______(1, 6)\nprint("You hit for", hit)',
        'import random\nhit = random.randint(1, 6)\nprint("You hit for", hit)',
        (c, o) => /randint|randrange|choice/.test(c) && /\d/.test(o),
      ],
      [
        'while',
        'Give the monster 15 health and hit it until it is gone.',
        '`while monster > 0:` and inside it, monster gets smaller by the hit.',
        'monster = 15\nwhile _______ > 0:\n    hit = random.randint(1, 6)\n    monster -= ___\n    print("Monster:", monster)',
        'monster = 15\nwhile monster > 0:\n    hit = random.randint(1, 6)\n    monster -= hit\n    print("Monster:", monster)',
        (c, o) => /while\b[^\n]*monster/.test(c) && /monster\s*(-=|=\s*monster\s*-)/.test(c),
      ],
      [
        'if',
        'Let the player choose: attack or heal.',
        '`input()` inside the loop, then `if choice == "a":` and `else:`',
        'choice = input("(a)ttack or (h)eal? ")\nif choice == "__":\n    ...\nelse:\n    health += __',
        'choice = input("(a)ttack or (h)eal? ")\nif choice == "a":\n    monster -= random.randint(1, 6)\nelse:\n    health += 4',
        (c, o) => /input\s*\(/.test(c) && /if\b.*==/.test(c) && /health\s*(\+=|=\s*health\s*\+)/.test(c),
      ],
      [
        'def',
        'You throw dice in many places. Make one function for it.',
        '`def dice():` with `return` inside. Then use `dice()` wherever you had `random.randint`.',
        'def dice():\n    ______ random.randint(1, 6)',
        'def dice():\n    return random.randint(1, 6)',
        (c, o) => /def\s+\w+\s*\(/.test(c) && /\breturn\b/.test(c),
      ],
      [
        'break',
        'The monster hits back. If your health is gone, it is over.',
        'After your turn: `health -= dice()`. If `health <= 0`, `print` something and `break`.',
        'health -= dice()\nif health <= __:\n    print("You lost...")\n    _____',
        'health -= dice()\nif health <= 0:\n    print("You lost...")\n    break',
        (c, o) => /health\s*(-=|=\s*health\s*-)/.test(c) && /\bbreak\b/.test(c),
      ],
      [
        'dict',
        'More monsters! Give each one its own health.',
        'A dictionary: `{"name": health}`. Then pick a name with `random.choice(list(monsters))`.',
        'monsters = {"Slime": 8, "_____": __}\nname = random.choice(list(monsters))\nmonster = monsters[____]',
        'monsters = {"Slime": 8, "Goblin": 12, "Dragon": 25}\nname = random.choice(list(monsters))\nmonster = monsters[name]',
        (c, o) => /=\s*\{\s*["'][^}]*:\s*\d/.test(c) && /\w+\[\s*\w+\s*\]/.test(c),
      ],
      [
        'append',
        'Collect treasure: each win puts something in your bag.',
        '`bag = []` at the start. `bag.append(...)` after a win. Show the bag at the end.',
        'bag = []\n...\nbag.______(random.choice(["gold", "ruby"]))\nprint(bag)',
        'bag = []\nbag.append(random.choice(["gold", "ruby", "map"]))\nprint("Your bag:", bag)',
        (c, o) => /\.append\s*\(/.test(c),
      ],
      [
        'try',
        'Somebody types nonsense and it crashes. Catch it!',
        'Ask for a number: how many potions? `int()` fails for "cat". Put it in `try:` and have a plan in `except ValueError:`',
        'try:\n    potions = int(input("Potions? "))\nexcept __________:\n    potions = __',
        'try:\n    potions = int(input("How many potions? "))\nexcept ValueError:\n    potions = 1',
        (c, o) => /except\s+ValueError/.test(c),
      ],
      [
        'class',
        'The big one: turn the monster into a class with its own hit().',
        '`class Monster:` with `def __init__(self, name, health)` and `def hit(self)`. `self.health` is "my own health".',
        'class Monster:\n    def __init__(self, name, health):\n        self.name = ____\n        self.health = ______\n    def hit(self):\n        self.health -= dice()',
        'class Monster:\n    def __init__(self, name, health):\n        self.name = name\n        self.health = health\n    def hit(self):\n        self.health -= dice()',
        (c, o) => /class\s+\w+/.test(c) && /self\.\w+\s*=/.test(c) && /\w+\s*=\s*[A-Z]\w*\s*\(/.test(c),
      ],
    ],
  },
};

// "This could be smarter": found in your own code, told with your own names. It goes away by itself when you change it
const TIPS = {
  py: [
    [
      /^[ \t]*(\w+)\s*=\s*\1\.(append|sort|remove|reverse|insert|clear)\(/m,
      m => [
        'append',
        `\`${m[2]}\` changes ${m[1]} itself and gives nothing back. This line turns ${m[1]} into None!`,
        `${m[1]}.${m[2]}(...)`,
        'Just call it, without `=`.',
      ],
    ],
    [
      /for\s+(\w+)\s+in\s+range\s*\(\s*len\s*\(\s*(\w+)\s*\)\s*\)/,
      m => [
        'enumerate',
        `You count to get the things in ${m[2]}. Python can hand them to you.`,
        `for item in ${m[2]}:`,
        'Need the number too? Use enumerate.',
      ],
    ],
    [
      /^\s*(\w+)\s*=\s*\1\s*([+\-*\/])\s*([^\n#]+)/m,
      m => ['var', `You wrote ${m[1]} twice. There is a short way.`, `${m[1]} ${m[2]}= ${m[3].trim()}`],
    ],
    [
      /["']\s*\+\s*str\s*\(\s*(\w+)\s*\)/,
      m => ['fstring', 'Gluing text with + and str() gets messy. An f-string does it for you.', `f"... {${m[1]}} ..."`],
    ],
    [
      /(\w+)\s*==\s*(True|False)\b/,
      m => ['if', `${m[1]} is already true or false.`, m[2] === 'True' ? `if ${m[1]}:` : `if not ${m[1]}:`],
    ],
    [
      /^\s*except\s*:/m,
      m => ['try', 'except: hides every mistake, your own typos too. Say which one you expect.', 'except ValueError:'],
    ],
    [
      /^\s*(\w+)\s*=\s*open\s*\(/m,
      m => ['with', 'This file stays open. with closes it by itself.', `with open(...) as ${m[1]}:`],
    ],
    [
      /^([ \t]*)print\(.*\)\n\1print\(.*\)\n\1print\(.*\)\n\1print\(.*\)/m,
      m => [
        'for',
        'Four prints in a row. Put the texts in a list, and let a loop do the work.',
        'for line in lines:\n    print(line)',
      ],
    ],
    [
      /^\s*if\s+(\w+)\s*==.*:\n(?:.*\n)+?\s*elif\s+\1\s*==.*:\n(?:.*\n)+?\s*elif\s+\1\s*==/m,
      m => [
        'dict',
        `Many questions about ${m[1]}. A dictionary can answer them all in one line.`,
        `answers = {"a": ..., "b": ...}\nprint(answers[${m[1]}])`,
      ],
    ],
    [
      /^[ \t]+(\w+)\.append\((.+)\)\s*$/m,
      (m, c) =>
        /for .*:\n[ \t]+\w+\.append\(/.test(c)
          ? ['comp', 'A loop that only fills a list fits in one line.', `${m[1]} = [${m[2]} for ... in ...]`]
          : null,
    ],
  ],
  html: [
    [
      /<img(?![^>]*\balt=)[^>]*>/i,
      m => ['img', 'This picture has no words for people who cannot see it.', '<img src="..." alt="what it shows">'],
    ],
    [
      /(style="[^"]+"[\s\S]*){3}/,
      m => [
        'class',
        'You repeat style="..." a lot. Give them one class, and write the look once in <style>.',
        '.card { ... }',
      ],
    ],
    [
      /<(b|i|u|p|h1|div|button)\b[^>]*>(?![\s\S]*<\/\1>)/i,
      m => ['tag', `<${m[1]}> is never closed.`, `<${m[1]}>...</${m[1]}>`],
    ],
    [/<br>\s*<br>\s*<br>/i, m => ['p', 'Many <br> for space? CSS does that better.', 'margin-top: 40px;']],
  ],
  css: [
    [
      /#[\w-]+\s*\{[^}]*\}[\s\S]*#[\w-]+\s*\{[^}]*\}[\s\S]*#[\w-]+\s*\{/,
      m => ['dotclass', 'Many rules for one #id each. A .class can be shared.', '.card { ... }'],
    ],
    [
      /!important/,
      m => [
        'rule',
        '!important wins every fight, and makes the next one harder. Pick the thing more exactly instead.',
        '.card h1 { ... }',
      ],
    ],
  ],
  js: [
    [/\bvar\s+(\w+)/, m => ['let', 'var is the old way, and it leaks out of { }.', `let ${m[1]}`]],
    [/[^=!]==[^=]/, m => ['jif', '== guesses: "5" == 5 is true. === is exact.', '===']],
    [/(\w+)\s*=\s*\1\s*\+\s*1\b/, m => ['let', `You wrote ${m[1]} twice. There is a short way.`, `${m[1]} += 1`]],
    [
      /["']\s*\+\s*\w+\s*\+\s*["']/,
      m => ['tpl', 'Gluing text with + gets messy. This is the f-string of JavaScript.', '`... ${x} ...`'],
    ],
  ],
};

// What went wrong, in normal words. First where, then why, and only then how
const ERR = [
  [
    /SyntaxError: expected ':'|SyntaxError: invalid syntax/,
    (m, l) =>
      /^\s*(if|elif|else|for|while|def|class|try|except|with)\b[^:]*$/.test(l)
        ? [
            'A : is missing.',
            'if, for, while, def and friends always end with a colon. It says: now come the lines that belong to me.',
          ]
        : /^\s*(if|elif|while)\b.*[^=!<>]=[^=]/.test(l)
          ? ['One = is too few here.', '= puts a value in. To ask if two things are the same, you need ==.']
          : [
              'Python cannot read this line.',
              'Look for a missing bracket, quote or comma, here or at the end of the line above.',
            ],
  ],
  [
    /SyntaxError: invalid syntax\. Maybe you meant '=='/,
    () => ['One = is too few here.', '= puts a value in. To compare, you need ==.'],
  ],
  [
    /SyntaxError: .*(was never closed|unexpected EOF|EOF while)/,
    () => ['Something was opened and never closed.', 'Count your brackets: each ( [ { needs its partner.'],
  ],
  [
    /SyntaxError: .*(unterminated|EOL while)/,
    () => ['A text is never closed.', 'A text needs the same quote at both ends.'],
  ],
  [
    /IndentationError: expected an indented block/,
    () => [
      'The lines that belong here must move to the right.',
      'After a colon, the next line starts with 4 spaces (Tab).',
    ],
  ],
  [
    /IndentationError|TabError/,
    () => ['The spaces in front do not match.', 'Lines that belong together start at exactly the same place.'],
  ],
  [
    /NameError: name '(\w+)' is not defined/,
    (m, l, c) => {
      const n = near(m[1], c);
      return [
        `Python does not know "${m[1]}".`,
        n
          ? `You do have something called ${n}. A typing mistake?`
          : new RegExp('["\']?' + m[1]).test(l) && /^[a-z]+$/i.test(m[1]) && !/[(=]/.test(l.split(m[1])[1] || '')
            ? `Is it a text? Then it needs quotes: "${m[1]}". Is it a name? Then it must get a value before this line.`
            : 'It must get a value before this line, and be spelled the same way, big and small letters too.',
      ];
    },
  ],
  [
    /TypeError: can only concatenate str.*"(\w+)"|TypeError: unsupported operand.*'(\w+)' and '(\w+)'/,
    () => [
      'Text and number do not mix with +.',
      'Turn the text into a number with int(), or put the number into the text with f"{...}".',
    ],
  ],
  [
    /TypeError: '(<|>|<=|>=)' not supported.*str/,
    () => ['You compare a text with a number.', 'input() always gives text. Put int( ) around it.'],
  ],
  [
    /TypeError: '(\w+)' object is not callable/,
    () => [
      'Something with ( ) after it is not a function.',
      'Did you give a name to a value that was a function before, like print or list?',
    ],
  ],
  [
    /TypeError: (\w+)\(\) (missing|takes)/,
    m => [
      `${m[1]} got the wrong number of things in its brackets.`,
      'Compare the def line with the place where you call it.',
    ],
  ],
  [
    /ValueError: invalid literal for int\(\).*: (.*)/,
    m => [
      `int() cannot make a number from ${m[1]}.`,
      'Only digits work. try / except ValueError catches what people type wrong.',
    ],
  ],
  [
    /IndexError/,
    () => ['There is nothing at that place in the list.', 'Counting starts at 0, so a list of 3 ends at number 2.'],
  ],
  [
    /KeyError: (.*)/,
    m => [`The dictionary has nothing called ${m[1]}.`, 'Spelled the same way? .get(...) asks without crashing.'],
  ],
  [/ZeroDivisionError/, () => ['You divide by 0, and nobody can do that.', 'Ask first: if it is not 0.']],
  [
    /AttributeError: '(\w+)' object has no attribute '(\w+)'/,
    m =>
      m[1] === 'NoneType'
        ? [
            'There is nothing in there (None).',
            'Some tools change the thing itself and give nothing back: write bag.append(x), not bag = bag.append(x).',
          ]
        : [
            `A ${m[1]} cannot do .${m[2]}`,
            'Spelled right? Is it really the kind of thing you think? print(type(it)) tells you.',
          ],
  ],
  [
    /ModuleNotFoundError: No module named '([\w.]+)'/,
    m => [
      `The tool ${m[1]} is not on this Mac.`,
      `Is your own file called ${m[1]}.py, or is it a typing mistake? Otherwise it must be installed first.`,
    ],
  ],
  [
    /FileNotFoundError.*'(.*)'/,
    m => [`There is no file called ${m[1]} here.`, 'It must be in the same folder as your program.'],
  ],
  [/RecursionError/, () => ['A function calls itself forever.', 'It needs an if that stops it.']],
  [/EOFError/, () => ['It waited for an answer and got none.', 'Type in the line at the bottom of the console.']],
  [
    /(\S+) is not defined/,
    (m, l, c) => {
      const n = near(m[1].replace(/\W/g, ''), c);
      return [
        `JavaScript does not know ${m[1]}.`,
        n ? `You do have ${n}. A typing mistake?` : 'Write let in front of it the first time.',
      ];
    },
  ],
  [
    /null|undefined is not an object/i,
    () => [
      'It looked for something on the page and found nothing.',
      'Is the id the same in both places? # for an id. And the script must come after the HTML.',
    ],
  ],
  [/Assignment to constant|read.?only property/i, () => ['const can never change.', 'Use let for things that change.']],
  [
    /never ends/,
    () => ['This loop never ends, so I stopped it.', 'Something inside must change, until the question becomes false.'],
  ],
  [
    /is not a function/,
    () => ['That is not a function.', 'Spelled right? Big and small letters count: getElementById, addEventListener.'],
  ],
  [
    /SyntaxError|Unexpected|Expected/i,
    () => ['JavaScript cannot read this.', 'Count ( ) and { }, and look for a missing quote.'],
  ],
];
function near(w, code) {
  const S = new Set(
    (code.match(/[A-Za-z_]\w+/g) || []).concat([
      'print',
      'input',
      'range',
      'append',
      'random',
      'while',
      'return',
      'console',
      'document',
    ]),
  );
  let best = '',
    d = 3;
  for (const x of S) {
    if (x === w) continue;
    const k = dist(w.toLowerCase(), x.toLowerCase());
    if (k < d && k <= Math.max(1, w.length / 3)) {
      d = k;
      best = x;
    }
  }
  return best;
}
function dist(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let q = [],
    p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], q[j - 2] + 1);
    }
    q = p;
    p = c;
  }
  return p[b.length];
}

// The line you are on, in normal words, straight away
const H = {
  html: 'the whole page',
  head: 'things you do not see: title and look',
  body: 'everything you see',
  title: 'the name in the tab',
  style: 'CSS: how it all looks',
  script: 'JavaScript: what it all does',
  h1: 'the biggest title',
  h2: 'a smaller title',
  h3: 'a small title',
  p: 'a piece of text',
  a: 'a link',
  img: 'a picture',
  ul: 'a list with dots',
  ol: 'a list with numbers',
  li: 'one thing in the list',
  button: 'a button to press',
  input: 'a box to type in',
  div: 'a box that groups things',
  span: 'a small piece inside a text',
  br: 'a new line',
  hr: 'a line across',
  b: 'bold',
  i: 'slanted',
  strong: 'important, bold',
  em: 'stressed, slanted',
  canvas: 'a surface to draw on',
  video: 'a video',
  audio: 'a sound',
  table: 'a table',
  tr: 'one row',
  td: 'one cell',
  th: 'a cell with a title',
  form: 'a group of boxes to send',
  label: 'words next to a box',
  textarea: 'a big box to type in',
  select: 'a list to choose from',
  option: 'one choice',
  section: 'a part of the page',
  header: 'the top part',
  footer: 'the bottom part',
  main: 'the main part',
  nav: 'links to move around',
  meta: 'a note for the browser',
  link: 'brings in another file',
};
const C = {
  color: 'the colour of the text',
  background: 'what is behind it',
  'background-color': 'the colour behind it',
  'font-size': 'how big the letters are',
  'font-family': 'which font',
  'font-weight': 'how bold',
  'text-align': 'left, center or right',
  padding: 'space inside the box',
  margin: 'space outside the box',
  border: 'a line around it',
  'border-radius': 'round corners',
  width: 'how wide',
  height: 'how high',
  'max-width': 'never wider than this',
  display: 'how the things inside stand',
  gap: 'space between the things',
  'justify-content': 'where they stand along the row',
  'align-items': 'where they stand across the row',
  transition: 'changes glide',
  transform: 'move, turn or grow it',
  opacity: 'how see-through',
  'box-shadow': 'a shadow',
  position: 'how it is placed',
  top: 'how far from the top',
  left: 'how far from the left',
  cursor: 'how the mouse looks here',
  animation: 'moves by itself',
  'grid-template-columns': 'the columns',
  'line-height': 'space between the lines',
  'letter-spacing': 'space between the letters',
  'text-shadow': 'a shadow behind the letters',
  overflow: 'what happens to what does not fit',
  'z-index': 'what lies on top',
  'text-decoration': 'lines under the text',
  'list-style': 'the dots of a list',
  'min-height': 'at least this high',
};
const short = (t, n = 26) => {
  t = t.trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
};
const LINE = {
  py: [
    [/^#/, () => 'a note for people. Python skips it'],
    [/^import (\w+)/, m => `brings in the tools of ${m[1]}`],
    [/^from (\S+) import (.+)/, m => `takes ${short(m[2])} out of ${m[1]}`],
    [/^for (\w+), *(\w+) in enumerate\((\w+)/, m => `goes through ${m[3]}: ${m[1]} is the number, ${m[2]} the thing`],
    [/^for (\w+) in range\((\d+)\)/, m => `repeats ${m[2]} times. ${m[1]} is 0, 1, 2 … ${m[2] - 1}`],
    [/^for (\w+) in range\((\d+), *(\d+)\)/, m => `${m[1]} goes from ${m[2]} to ${m[3] - 1} (${m[3]} is left out)`],
    [/^for (\w+) in range\((.+)\)/, m => `repeats ${short(m[2])} times, ${m[1]} counts from 0`],
    [/^for (\w+) in (.+?):?$/, m => `once for each thing in ${short(m[2])}. It is called ${m[1]}`],
    [/^while True/, () => 'repeats forever, until break'],
    [/^while (.+?):?$/, m => `repeats as long as ${say(m[1])}`],
    [/^if __name__/, () => 'only when this file is started itself'],
    [/^if (.+?):?$/, m => `only if ${say(m[1])}`],
    [/^elif (.+?):?$/, m => `if not that, but ${say(m[1])}`],
    [/^else/, () => 'in every other case'],
    [/^def (\w+)\(\)/, m => `makes a tool called ${m[1]}. Use it with ${m[1]}()`],
    [
      /^def (\w+)\((.+)\)/,
      m => `makes a tool called ${m[1]}. It needs ${short(m[2].replace(/\bself,? ?/, '') || 'nothing')}`,
    ],
    [/^return (.+)/, m => `hands back ${short(m[1])} and leaves`],
    [/^return/, () => 'leaves the function'],
    [/^class (\w+)/, m => `a plan for making a ${m[1]}`],
    [
      /^(\w+) *= *\1\.(append|sort|remove|reverse|insert|clear)\(/,
      m => `careful: ${m[2]} gives nothing back, so ${m[1]} becomes None`,
    ],
    [/^break/, () => 'jumps out of the loop'],
    [/^continue/, () => 'skips to the next round'],
    [/^try/, () => 'tries the lines below'],
    [/^except (\w+)/, m => `the plan for a ${m[1]}`],
    [/^with open\((.+?)\) as (\w+)/, m => `opens ${short(m[1])} as ${m[2]}, and closes it by itself`],
    [/^print\(f(["'])/, () => 'shows a text with values in the { }'],
    [/^print\(\)/, () => 'an empty line'],
    [/^print\((.+)\)/, m => `shows ${short(m[1])}`],
    [/^(\w+)\.append\((.+)\)/, m => `puts ${short(m[2])} at the end of ${m[1]}`],
    [/^(\w+) *= *(int|float)\(input\((.*)\)\)/, m => `asks, makes a number of it, and keeps it as ${m[1]}`],
    [/^(\w+) *= *input\(/, m => `asks, and keeps the text as ${m[1]}`],
    [/^(\w+) *= *random\.randint\((.+), *(.+)\)/, m => `a dice from ${m[2]} to ${m[3]}, kept as ${m[1]}`],
    [/^(\w+) *= *random\.choice\((.+)\)/, m => `picks one from ${short(m[2])}, by chance`],
    [/^self\.(\w+) *= *(.+)/, m => `my own ${m[1]} is ${short(m[2])}`],
    [/^(\w+) *\+= *(.+)/, m => `${m[1]} grows by ${short(m[2])}`],
    [/^(\w+) *-= *(.+)/, m => `${m[1]} shrinks by ${short(m[2])}`],
    [/^(\w+) *= *\[.*\bfor\b/, m => `builds the list ${m[1]} in one go`],
    [/^(\w+) *= *\[/, m => `${m[1]} is a list`],
    [/^(\w+) *= *\{/, m => `${m[1]} is a dictionary: look things up by name`],
    [/^(\w+) *= *(["'f].*)/, m => `${m[1]} is the text ${short(m[2])}`],
    [/^(\w+) *= *(-?[\d.]+)$/, m => `${m[1]} is ${m[2]}`],
    [/^(\w+) *= *(\w+)\(/, m => `runs ${m[2]} and keeps the answer as ${m[1]}`],
    [/^(\w+) *= *(.+)/, m => `works out ${short(m[2])} and calls it ${m[1]}`],
    [/^time\.sleep\((.+)\)/, m => `waits ${m[1]} seconds`],
    [/^(\w+)\(/, m => `runs ${m[1]}`],
  ],
  html: [
    [/^<!--/, () => 'a note. Nobody sees it on the page'],
    [/^<!doctype/i, () => 'says: this is a modern page'],
    [/^<\/(\w+)/, m => `here ends ${H[m[1].toLowerCase()] || m[1]}`],
    [
      /^<(\w+)/,
      (m, l) => {
        const t = m[1].toLowerCase(),
          i = /\bid=["']([^"']+)/.exec(l),
          k = /\bclass=["']([^"']+)/.exec(l),
          h = /\bhref=["']([^"']+)/.exec(l);
        return H[t]
          ? H[t] +
              (h ? `, goes to ${short(h[1])}` : '') +
              (i ? `. JavaScript finds it as #${i[1]}` : '') +
              (k ? `. CSS finds it as .${k[1].split(' ')[0]}` : '')
          : '';
      },
    ],
  ],
  css: [
    [/^\/\*/, () => 'a note'],
    [/^([^{}:]+):hover *\{/, m => `while the mouse is on ${short(m[1])}`],
    [/^\.([\w-]+) *\{/, m => `everything with class="${m[1]}"`],
    [/^#([\w-]+) *\{/, m => `the one with id="${m[1]}"`],
    [/^@media/, () => 'only on some screens'],
    [/^@keyframes (\S+)/, m => `the movement ${m[1]}, step by step`],
    [/^body *\{/, () => 'the whole page looks like this'],
    [/^([\w-]+) *: *([^;]+);?/, m => (C[m[1]] ? `${C[m[1]]}: ${short(m[2])}` : '')],
    [/^([^{}]+)\{/, m => `every ${short(m[1])} looks like this`],
    [/^\}/, () => ''],
  ],
  js: [
    [/^\/\//, () => 'a note. JavaScript skips it'],
    [
      /^(let|const|var) (\w+) *= *document\.querySelector\((.+?)\)/,
      m => `finds ${m[3]} on the page and calls it ${m[2]}`,
    ],
    [/^(let|const|var) (\w+) *= *\[/, m => `${m[2]} is an array (Python: a list)`],
    [/^const (\w+) *= *(.+?);?$/, m => `${m[1]} is ${short(m[2])}, forever`],
    [/^let (\w+) *= *(.+?);?$/, m => `${m[1]} starts as ${short(m[2])}`],
    [/^function (\w+)/, m => `makes a tool called ${m[1]} (Python: def)`],
    [/^(\w+)\.addEventListener\(["'`](\w+)/, m => `each time: ${m[2]} on ${m[1]}, do this`],
    [/^console\.log\((.*)\)/, m => `shows ${short(m[1])} in the console (Python: print)`],
    [/^if *\((.+)\)/, m => `only if ${say(m[1])}`],
    [/^\}? *else/, () => 'in every other case'],
    [/^for *\((?:const|let) (\w+) of (\w+)/, m => `once for each thing in ${m[2]}, called ${m[1]}`],
    [/^for *\(/, () => 'counts: start; go on while; step'],
    [/^while *\((.+)\)/, m => `repeats as long as ${say(m[1])}`],
    [/^return\b *(.*?);?$/, m => (m[1] ? `hands back ${short(m[1])}` : 'leaves the function')],
    [/^setInterval/, () => 'again and again, on a timer'],
    [/^setTimeout/, () => 'once, a little later'],
    [/^\}, *(\d+)\)/, m => `the time: ${m[1] / 1000} second${m[1] === '1000' ? '' : 's'}`],
    [/^([\w.]+)\.textContent *= *(.+?);?$/, m => `writes ${short(m[2])} into ${m[1]}`],
    [/^([\w.]+)\.style\.(\w+) *= *(.+?);?$/, m => `changes the look of ${m[1]}: ${m[2]} is ${short(m[3])}`],
    [/^(\w+)\.push\((.+)\)/, m => `puts ${short(m[2])} at the end of ${m[1]} (Python: append)`],
    [/^(\w+)(\+\+|\s*\+= *1);?$/, m => `${m[1]} goes up by 1`],
    [/^(\w+) *\+= *(.+?);?$/, m => `${m[1]} grows by ${short(m[2])}`],
    [/^(\w+) *-= *(.+?);?$/, m => `${m[1]} shrinks by ${short(m[2])}`],
    [/^(\w+)\(/, m => `runs ${m[1]}`],
  ],
};
function say(t) {
  return short(
    t
      .replace(/ *={2,3} */g, ' is ')
      .replace(/ *!={1,2} */g, ' is not ')
      .replace(/ *>= */g, ' is at least ')
      .replace(/ *<= */g, ' is at most ')
      .replace(/ *> */g, ' is more than ')
      .replace(/ *< */g, ' is less than ')
      .replace(/ *&& */g, ' and ')
      .replace(/ *\|\| */g, ' or ')
      .replace(/ % 2 is 0/, ' is even'),
    46,
  );
}
if (typeof module !== 'undefined') module.exports = { STARS, SEEN, QUESTS, TIPS, ERR, LINE, near, say };
