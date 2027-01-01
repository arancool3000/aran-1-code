// The list that opens while you type. Every word says what it does. | is where the cursor lands
const WORDS = {
  py: `
print|print(|)|shows something
input|input("|")|asks, and gives a text back
int|int(|)|makes a whole number of a text
float|float(|)|makes a number with a point
str|str(|)|makes a text
len|len(|)|how many are in it
range|range(|)|counts: 0, 1, 2 ...
random|random|dice and chance. Needs import random
import|import |brings in tools
from|from |takes something out of a tool
def|def |():|makes your own function
return|return |hands an answer back
if|if |:|only when it is true
elif|elif |:|or else, if this is true
else|else:|in every other case
for|for | in :|once for each thing
while|while |:|as long as it is true
break|break|jumps out of the loop
continue|continue|skips to the next round
class|class |:|a plan for making things
try|try:|tries, with a plan for mistakes
except|except |:|the plan
with|with open("|") as f:|opens a file and closes it
True|True|yes
False|False|no
None|None|nothing at all
and|and |both must be true
or|or |one is enough
not|not |the opposite
in|in |is it inside?
sum|sum(|)|adds a list up
max|max(|)|the biggest
min|min(|)|the smallest
round|round(|)|rounds a number
sorted|sorted(|)|a new list, in order
enumerate|enumerate(|)|number and thing together
abs|abs(|)|without the minus
type|type(|)|what kind of thing it is
list|list(|)|makes a list
time|time|clock and waiting. Needs import time
math|math|roots, pi and more. Needs import math`,
  html: `
h1|<h1>|</h1>|the biggest title
h2|<h2>|</h2>|a smaller title
p|<p>|</p>|a piece of text
a|<a href="|"></a>|a link
img|<img src="|" alt="">|a picture
button|<button id="|"></button>|something to press
input|<input id="|" placeholder="">|a box to type in
ul|<ul>~  <li>|</li>~</ul>|a list with dots
ol|<ol>~  <li>|</li>~</ol>|a list with numbers
li|<li>|</li>|one thing in a list
div|<div class="|">~  ~</div>|a box that groups things
span|<span>|</span>|a small piece of text
b|<b>|</b>|bold
i|<i>|</i>|slanted
br|<br>|a new line
hr|<hr>|a line across
style|<style>~|~</style>|CSS goes in here
script|<script>~|~</script>|JavaScript goes in here
canvas|<canvas id="|" width="400" height="300"></canvas>|a surface to draw on
table|<table>~  <tr><td>|</td></tr>~</table>|a table
header|<header>|</header>|the top part
main|<main>|</main>|the main part
footer|<footer>|</footer>|the bottom part
section|<section>~  |~</section>|a part of the page
video|<video src="|" controls></video>|a video
textarea|<textarea id="|"></textarea>|a big box to type in
label|<label>|</label>|words next to a box`,
  js: `
console|console.log(|);|shows something in the console
let|let | = ;|a name that can change
const|const | = ;|a name that never changes
function|function |() {~  ~}|makes your own function
if|if (|) {~  ~}|only when it is true
else|else {~  |~}|in every other case
for|for (const | of ) {~  ~}|once for each thing
while|while (|) {~  ~}|as long as it is true
return|return |;|hands an answer back
document|document.querySelector("#|")|finds something on the page
querySelector|querySelector("#|")|finds one thing. # id, . class
addEventListener|addEventListener("click", () => {~  |~});|reacts to a click
setInterval|setInterval(() => {~  |~}, 1000);|again and again. 1000 is a second
setTimeout|setTimeout(() => {~  |~}, 1000);|once, a bit later
Math|Math.floor(Math.random() * |)|a random number from 0
textContent|textContent = |the words in it
true|true|yes
false|false|no
null|null|nothing
alert|alert("|");|a small window with a message
key|addEventListener("keydown", (e) => {~  if (e.key === "|") {~    ~  }~});|reacts to the keyboard`,
};
const SPLIT3 = l => {
  const p = l.split('|'),
    say = p.pop(),
    name = p.shift();
  return { w: name, put: p.join('|').replace(/~/g, '\n'), say };
};
for (const l in WORDS) WORDS[l] = WORDS[l].trim().split('\n').map(SPLIT3);
const DOTS = {
  random:
    'randint(|)=a whole number, both ends count;choice(|)=picks one from a list;shuffle(|)=mixes a list;random()=a number from 0 to 1;sample(|, 2)=picks some, none twice',
  time: 'sleep(|)=waits this many seconds;time()=seconds since 1970',
  math: 'sqrt(|)=the square root;pi=3.14159...;floor(|)=rounds down;ceil(|)=rounds up;sin(|)=sine;cos(|)=cosine',
  text: 'upper()=ALL BIG;lower()=all small;strip()=without spaces at the ends;split(|)=cuts into a list;replace("|", "")=swaps one thing for another;startswith("|")=does it begin like this?;isdigit()=only digits?;format(|)=fills in the { };join(|)=glues a list together;count("|")=how often it is in there;title()=Every Word Big',
  list: 'append(|)=adds one at the end;pop()=takes the last one out;remove(|)=takes this one out;sort()=puts it in order;reverse()=turns it round;insert(0, |)=puts it in at a place;index(|)=where is it?;count(|)=how often is it in there;clear()=empties it',
  dict: 'get("|", 0)=looks up, without crashing;keys()=all the names;values()=all the values;items()=names and values together;pop("|")=takes one out',
  Math: 'random()=from 0 to 1;floor(|)=rounds down;round(|)=rounds;max(|)=the biggest;min(|)=the smallest;abs(|)=without the minus;PI=3.14159...',
  console: 'log(|)=shows something',
  document:
    'querySelector("#|")=finds one thing;querySelectorAll("|")=finds all of them;createElement("|")=makes a new thing;body=the whole page',
  el: 'textContent=the words in it;style=its look;addEventListener("click", () => {~  |~});=reacts to a click;classList.add("|")=gives it a class;value=what was typed in the box;remove()=takes it off the page;append(|)=puts something in it;innerHTML=the HTML in it',
  arr: 'push(|);=adds one at the end;pop()=takes the last one out;length=how many;includes(|)=is it in there?;join(", ")=glues it together;forEach((x) => {~  |~});=once for each;map((x) => |)=a new array, each one changed;filter((x) => |)=only some of them',
};
for (const k in DOTS)
  DOTS[k] = DOTS[k].split(/;(?=[\w]+[(.=;]|[a-zA-Z]+$)/).map(x => {
    const i = x.lastIndexOf('=');
    return { w: x.slice(0, i).split(/[(;]/)[0], put: x.slice(0, i).replace(/~/g, '\n'), say: x.slice(i + 1) };
  });
const VALUES = {
  display: ['flex', 'grid', 'block', 'none'],
  'text-align': ['center', 'left', 'right'],
  'justify-content': ['center', 'space-between', 'flex-start', 'flex-end', 'space-around'],
  'align-items': ['center', 'stretch', 'flex-start', 'flex-end'],
  'font-weight': ['bold', 'normal'],
  cursor: ['pointer', 'grab', 'none'],
  position: ['relative', 'absolute', 'fixed'],
  color: ['white', 'gold', 'tomato', 'lime', 'skyblue', 'hotpink', '#'],
  background: ['black', 'gold', 'tomato', 'skyblue', 'linear-gradient(|, )', '#'],
  'font-family': ['system-ui', 'monospace', 'Georgia', 'ui-rounded, system-ui'],
  transition: ['.3s'],
  overflow: ['hidden', 'auto'],
  transform: ['scale(|)', 'rotate(|deg)', 'translateY(|px)'],
  border: ['2px solid |'],
  'text-decoration': ['none', 'underline'],
  'flex-direction': ['column', 'row'],
  'box-shadow': ['0 8px 24px |'],
};
/** What could come next here? code up to the cursor -> [{w, put, say}] and how many letters are already there */
function offer(lang, before, all) {
  let m;
  const line = before.slice(before.lastIndexOf('\n') + 1),
    pick = (L, w) => L.filter(x => x.w.toLowerCase().startsWith(w.toLowerCase()) && x.w !== w).slice(0, 8);
  if (lang === 'py' || lang === 'js') {
    const q = line.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
    if ((/["'`]/.test(q) && !/\$\{[^}]*$|\{[^}]*$/.test(q)) || (lang === 'py' ? /#/ : /\/\//).test(q)) return null;
    if ((m = /([\w\])"']+)\.(\w*)$/.exec(line))) {
      const o = m[1],
        w = m[2];
      let k = DOTS[o] && o;
      if (!k) {
        const d =
          [
            ...all.matchAll(new RegExp('(?:^|[\\s;(])' + o.replace(/\W/g, '\\$&') + '\\s*=\\s*([^\\n]*)', 'g')),
          ].pop()?.[1] || '';
        k =
          lang === 'py'
            ? /["']$/.test(o) || /^(f?["']|input\(|str\()/.test(d)
              ? 'text'
              : /^\[|^list\(|\.split\(/.test(d) || o === 'bag'
                ? 'list'
                : /^\{/.test(d)
                  ? 'dict'
                  : 'list'
            : /^\[/.test(d)
              ? 'arr'
              : /querySelector|getElementById|createElement/.test(d) || /\)$/.test(o)
                ? 'el'
                : 'el';
      }
      return { n: w.length, list: pick(DOTS[k], w) };
    }
    m = /[A-Za-z_]\w*$/.exec(line);
    if (
      !m ||
      m[0].length < 2 ||
      (/\bdef \w*$|\bclass \w*$|\b(let|const|function) \w*$|\bfor (\(const )?\w*$|\bimport \w*$/.test(line) &&
        !/\bimport \w*$/.test(line))
    )
      return null;
    const w = m[0];
    if (/^\s*import \w*$/.test(line))
      return {
        n: w.length,
        list: pick(
          [
            ['random', 'dice and chance'],
            ['time', 'clock and waiting'],
            ['math', 'roots, pi and more'],
            ['turtle', 'draws with a turtle'],
            ['json', 'saves lists and dictionaries'],
            ['datetime', 'dates'],
          ].map(x => ({ w: x[0], put: x[0], say: x[1] })),
          w,
        ),
      };
    const own = [...new Set(all.match(/[A-Za-z_]\w{2,}/g) || [])]
      .filter(x => x !== w && !WORDS[lang].some(y => y.w === x))
      .map(x => ({
        w: x,
        put: new RegExp('(def|function) ' + x + '\\b').test(all) ? x + '(|)' : x,
        say: new RegExp('(def|function) ' + x + '\\b').test(all) ? 'your own function' : 'your own name',
        own: 1,
      }));
    const start = /^\s*\w*$/.test(line);
    return {
      n: w.length,
      list: [
        ...pick(own, w).slice(0, 4),
        ...pick(
          WORDS[lang].filter(
            x =>
              start ||
              !/^(def|if|elif|else|for|while|class|try|except|with|return|break|continue|function|let|const|from|import)$/.test(
                x.w,
              ) ||
              (lang === 'py' && /^(if|else|for)$/.test(x.w)),
          ),
          w,
        ),
      ].slice(0, 8),
    };
  }
  if (lang === 'css') {
    if ((m = /([\w-]+)\s*:\s*([\w#-]*)$/.exec(line))) {
      const v = VALUES[m[1]] || (/color$/.test(m[1]) ? VALUES.color : null);
      return v
        ? {
            n: m[2].length,
            list: v
              .filter(x => x.startsWith(m[2]) && x !== m[2])
              .map(x => ({
                w: x.replace('|', ''),
                put: x + (/\|/.test(x) ? '' : ';'),
                say: /color|background/.test(m[1]) && /^[a-z]+$/.test(x) ? '●' : '',
                tint: /^[a-z]+$/.test(x) && /color|background/.test(m[1]) ? x : '',
              })),
          }
        : null;
    }
    if ((m = /(?:^|[{;\s])([a-z][\w-]*)$/.exec(line)) && before.lastIndexOf('{') > before.lastIndexOf('}'))
      return {
        n: m[1].length,
        list: pick(
          Object.keys(C).map(x => ({ w: x, put: x + ': |;', say: C[x] })),
          m[1],
        ),
      };
    return null;
  }
  if (lang === 'html') {
    if ((m = /<(\w*)$/.exec(line))) return { n: m[0].length, list: pick(WORDS.html, m[1]) };
    if ((m = /^\s*([a-z]\w*)$/.exec(line)))
      return m[1].length >= 1 ? { n: m[1].length, list: pick(WORDS.html, m[1]) } : null;
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = { WORDS, DOTS, offer };
