// Checked facts. Aran-1 gets the ones that fit your question, so that a quick answer is also a right one.
// Every line: what to look for in the question or the marked code, and what is true about it.
const FACTS = {
  py: [
    [
      /\b(int|str|float)\b|text.*number|number.*text/i,
      '`input()` always returns a str. `int("5")` makes 5. `"5" + "5"` is `"55"`. `"5" * 3` is `"555"`. `int("3.5")` is an error, `float("3.5")` works.',
    ],
    [
      /\brange\b/,
      '`range(5)` gives 0,1,2,3,4: five numbers, the end is left out. `range(2, 5)` gives 2,3,4. `range(10, 0, -1)` counts down from 10 to 1.',
    ],
    [
      /\bglobal\b|\bscope\b|UnboundLocal|inside (a|the) function/i,
      'A name given a value inside a function is local: it is gone after the function and does not change a name outside. To get a value out, `return` it. Reading an outside name works, changing it needs global, but `return` is cleaner.',
    ],
    [
      /\breturn\b.*\bprint\b|\bprint\b.*\breturn\b|\breturn\b/,
      'print only shows a value to people. `return` hands it back to the code that called the function, and ends the function. A function without `return` gives `None`.',
    ],
    [
      /\bsort(ed)?\b|\bappend\b|\bremove\b|\breverse\b|\bpop\b/,
      '`list.sort()`, `.append()`, `.remove()` and `.reverse()` change the list itself and `return` `None`. `sorted(x)` returns a new list. `.pop()` removes the last item and returns it.',
    ],
    [
      /\bcopy\b|b = a\b|same list/i,
      '`b = a` does not copy a list: both names mean the same list. `a.copy()` or `a[:]` makes a copy.',
    ],
    [
      /\bdict|dictionary|\{.*:/i,
      '`d["x"]` is an error (`KeyError`) when "x" is missing. `d.get("x", 0)` gives 0 instead. `"x" in d` looks at the names, not at the values. `for k, v in d.items()` gives both.',
    ],
    [
      /\bbreak\b|\bcontinue\b/,
      'break leaves the innermost loop at once. continue skips to the next round. Neither ends the whole program.',
    ],
    [
      /\bwhile\b/,
      'while checks its question before every round. Something in the loop must change the answer, otherwise it never ends. `while True` runs until break.',
    ],
    [/\belif\b|\belse\b/, 'In if / elif / else only the first true branch runs. Two separate ifs are both checked.'],
    [
      /\brandom\b/,
      '`random.randint(1, 6)` includes both 1 and 6. `random.choice(list)` picks one item. `random.shuffle(list)` changes the list itself and returns `None`. `import random` is needed once, at the top.',
    ],
    [
      /\bself\b|\bclass\b|__init__/,
      'self is the one object the method was called on. `__init__` runs when an object is made. `obj.method(3)` passes obj as self automatically. `self.x` belongs to that one object.',
    ],
    [
      /\btry\b|\bexcept\b/,
      'When a line in try fails, the rest of try is skipped and the matching except runs. If nothing fails, except is skipped.',
    ],
    [
      /\bf["']|f-string|format/i,
      'An f-string needs the f before the quote. Anything can be worked out between `{ }`. `f"{x:.2f}"` shows two digits after the point.',
    ],
    [
      /\bindent|spaces|IndentationError/i,
      'The indentation decides which lines belong to if, for, while, def or class. Use 4 spaces and do not mix tabs and spaces.',
    ],
    [
      /\[-?\d*:-?\d*\]|\bslice|\bindex\b/i,
      'Counting starts at 0. `x[-1]` is the last item. `x[1:3]` gives items 1 and 2, the end is left out. A slice never gives an `IndexError`, a single index can.',
    ],
    [/\bsleep\b|\btime\b/, 'time.sleep(1) stops the whole program for one second. import time is needed.'],
    [
      /\bopen\b|\bfile\b/,
      '`open(name, "w")` empties the file at once. `"a"` adds at the end. with closes the file by itself. `f.read()` gives one str, `for line in f` gives line by line, each with its line break at the end.',
    ],
    [/==|\bis\b/, '= gives a name a value, == asks whether two values are the same. Use is only with None: x is None.'],
    [/\band\b|\bor\b|\bnot\b/, 'x == 1 or 2 is always true. Write x == 1 or x == 2, or x in (1, 2).'],
    [/\/\/|%|\bdivi/i, '7 / 2 is 3.5, 7 // 2 is 3, 7 % 2 is 1 (what is left over). n % 2 == 0 means n is even.'],
    [
      /\bpygame\b/,
      'A pygame program needs `pygame.init()`, a window from `pygame.display.set_mode`, a loop that reads `pygame.event.get()`, draws, calls `pygame.display.flip()`, and `clock.tick(60)` for the speed.',
    ],
  ],
  html: [
    [
      /position\s*:?\s*(absolute|relative|fixed|sticky)|\babsolute\b/i,
      '`position: absolute` takes an element out of the normal order and places it with top, left, right, bottom, measured from the nearest parent that has `position: relative` (or another position), otherwise from the page. Other elements then act as if it was not there. `position: relative` on the box around it makes that box the starting point. `position: fixed` measures from the window and stays when you scroll.',
    ],
    [
      /z-index/i,
      '`z-index` decides what lies on top. It only works on elements that have a position other than static, or inside flex or grid.',
    ],
    [
      /\bflex\b|next to each other|side by side|justify|align-items/i,
      '`display: flex` goes on the parent and puts its children in a row. `justify-content` moves them along the row, `align-items` across it. `flex-direction: column` makes it a column. gap is the space between.',
    ],
    [
      /\bcenter|middle/i,
      'To centre something in a box: on the box, `display: flex; justify-content: center; align-items: center;` and give the box a height. `text-align: center` only moves text and inline things.',
    ],
    [
      /\bpadding\b|\bmargin\b/i,
      'padding is inside the border and gets the background colour. margin is outside and is always see-through. Two vertical margins that touch become one, the bigger one.',
    ],
    [
      /\binline\b|\bblock\b|\bspan\b|\bdiv\b/i,
      'div, p, h1 and ul start on a new line and are as wide as their parent. span, a, b and img stay in the line; width and height do nothing on a span unless display is `inline-block` or block.',
    ],
    [
      /\b(vh|vw|rem|em)\b|100%/i,
      '`100vh` is the height of the window, `100vw` its width. % is measured from the parent; `height: 100%` needs a parent with a height. `1rem` is normally `16px`.',
    ],
    [
      /overflow/i,
      '`overflow: hidden` cuts off what does not fit in the box. `overflow: auto` adds a scroll bar when needed.',
    ],
    [
      /\bclass\b|\bid\b/i,
      'Many elements can share a class, an id belongs to one element. In CSS `.name` is a class and `#name` is an id. In HTML there is no dot or hash.',
    ],
    [
      /wins|override|not working|why.*(colou?r|css)|!important/i,
      'When two CSS rules fit, an id beats a class, a class beats a tag, and with equal strength the later rule wins. `style="..."` in the tag beats rules in `<style>`.',
    ],
    [
      /:hover|transition|animation|@keyframes/i,
      'transition belongs on the normal rule, so that it glides in both directions. `@keyframes` describes an animation, and `animation: name 1s infinite;` starts it.',
    ],
    [
      /transform|rotate|scale|translate/i,
      '`transform: translate, rotate and scale` change only how an element is drawn. Its place in the page stays as it was.',
    ],
    [
      /<script|script tag|null/i,
      'A script runs at the place where it stands. `document.querySelector` finds only what comes above it, so the `<script>` goes at the end of the page. If nothing is found, the result is null.',
    ],
    [
      /<form|submit/i,
      'A button inside a form sends the form and reloads the page. `event.preventDefault()` in the submit handler, or `type="button"`, stops that.',
    ],
    [
      /background/i,
      '`background-size: cover` fills the box and may cut the picture, contain shows all of it. A background is only seen when the element has a size.',
    ],
    [
      /<img|picture|image/i,
      'src is relative to the HTML file. If only a broken picture shows, the name or the folder is wrong; big and small letters can matter. alt is shown instead.',
    ],
  ],
  js: [
    [
      /\blet\b|\bconst\b|\bvar\b/,
      'let makes a name that can change, const one that can never get another value. Both only live inside the `{ }` where they were made. The content of a const array or object can still change.',
    ],
    [
      /===|==(?!=)|=(?!=)/,
      '= puts a value in. === asks if value and kind are the same. == guesses: `"5" == 5` is true. `if (x = 5)` puts 5 into x and is always true.',
    ],
    [
      /addEventListener|onclick|\bevent\b/i,
      '`addEventListener("click", f)` needs the function itself, without ( ). `f()` would run it right away and hand over its result. The listener runs every time, until it is removed.',
    ],
    [
      /querySelector|getElementById|null/i,
      '`querySelector` takes a CSS selector: `"#id", ".class" or "tag"`, and gives the first match or null. `getElementById` takes the id without #. `querySelectorAll` gives all matches.',
    ],
    [
      /setInterval|setTimeout|clearInterval/i,
      '`setInterval(f, 1000)` runs f every second until `clearInterval(id)`. `setTimeout(f, 1000)` runs it once. The program goes on at once, it does not wait.',
    ],
    [
      /textContent|innerHTML|innerText|\.value\b/i,
      '`textContent` is the text of an element. `innerHTML` is read as HTML, so never put text that somebody typed into it. An input box keeps its text in `.value`, and that is always a string.',
    ],
    [
      /\bof\b|\bin\b|forEach|\bfor\b/,
      '`for (const x of list)` gives the items. `for (const x in list)` gives the indexes as text. `for (let i = 0; i < n; i++)` counts.',
    ],
    [
      /\bpush\b|\bsplice\b|\.length\b|array/i,
      'push adds at the end and returns the new length. pop takes the last one. length has no ( ). `splice(i, 1)` takes out item i. Counting starts at 0.',
    ],
    [
      /=>|\bfunction\b/,
      '`(x) => x * 2` returns `x * 2` by itself. With `{ }` you must write `return`. Functions made with function can be called above the place where they stand, const ones cannot.',
    ],
    [/`|\$\{/, 'Template text needs backticks, not normal quotes. ${ } works out what is inside.'],
    [
      /Math\.random|random/i,
      '`Math.random()` gives a number from 0 up to, but never, 1. `Math.floor(Math.random() * 6) + 1` throws a dice.',
    ],
    [
      /\.style\b|classList/i,
      '`element.style.left` needs a unit: `"20px"`, not 20. `background-color` is written `backgroundColor`. `classList.add, remove and toggle` switch classes.',
    ],
    [
      /keydown|keyboard|\bkey\b/i,
      '`document.addEventListener("keydown", e => ...)` hears every key. `e.key` is `"ArrowLeft"`, " " for space, or the letter.',
    ],
    [
      /NaN|parseInt|Number\(|\+ *["']|["'] *\+/i,
      '`"5" + 1` is `"51"`, because + glues texts. `"5" - 1` is 4. `Number("5")` or `parseInt("5")` makes a number. `NaN` means: not a number.',
    ],
    [
      /getBoundingClientRect|collision|touch|overlap/i,
      '`getBoundingClientRect()` gives left, top, right and bottom on the screen. Two boxes overlap when `a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top`.',
    ],
    [
      /canvas|getContext/i,
      'A canvas is drawn on with `ctx = canvas.getContext("2d")`, `ctx.fillStyle = "gold"`, `ctx.fillRect(x, y, w, h)`. For movement, clear it with `clearRect` and draw again in `requestAnimationFrame`.',
    ],
    [
      /localStorage/i,
      'localStorage keeps only texts. `localStorage.setItem("best", 7)`, then `Number(localStorage.getItem("best"))`. A missing one is null.',
    ],
    [
      /async|await|fetch|Promise/i,
      'fetch takes time. `const r = await fetch(url); const data = await r.json();` works only inside an async function or a module.',
    ],
  ],
};
FACTS.css = FACTS.html;
/** The facts that fit: first to the question and the marked part, then to the line you are on */
function factsFor(langs, question, part, line) {
  const o = [];
  for (const t of [question, part, line])
    for (const l of langs)
      for (const [re, f] of FACTS[l] || []) if (t && o.length < 5 && re.test(t) && !o.includes(f)) o.push(f);
  return o;
}
if (typeof module !== 'undefined') module.exports = { FACTS, factsFor };
