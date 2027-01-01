# Aran-1 Code

A coding app for the Mac that teaches you **while you write your own code**. Python, HTML, CSS and JavaScript.

![The start screen: a night sky with a star for every idea](docs/home.png)

You write the code. A little character walks along from line to line, says what each line does, and tells you which values it really had in your last run.

![Python: the little one says what the line did](docs/python.png)

## What it does

**It explains while you type.** Every line in plain words, at once. Mistakes too: what is wrong, why, and what to look at.

**Slow motion.** Any Python program becomes a film you can drag back and forth. You see every value change. Programs that use chance replay exactly the run you just saw.

![Slow motion: every value, step by step](docs/slow-motion.png)

**Your page is alive.** HTML, CSS and JavaScript show up while you type. Hold ⌥ and drag on a number, and watch it change. Click something on the page to find its code.

![A first website, one small step at a time](docs/website.png)

**Real projects in small steps.** Build a website with a game on it, planet cards, a star to catch, a monster battle or secret messages in Python. Or say what you want to build, and the AI cuts it into steps that *you* write. Each step notices by itself when it is done.

**It learns what you find hard.** One quick slip in something you know is a one-off, and is not held against you. What keeps coming back is a weak spot: you get exercises for exactly that, after ten minutes, a day and four days, until it is gone. You can always say "that was only a slip".

![A mistake, explained](docs/mistake.png)

**54 lessons, 181 kinds of exercises,** with new numbers and names every time. Every answer is checked by really running it.

![A lesson with slow motion inside](docs/lesson.png)

**Your sky.** Every idea is a star. Stars light up when you use the idea yourself, and turn to gold when it stays.

![The sky](docs/sky.png)

**A time machine.** Every version of every file is kept. Nothing is ever lost.

## Try it

You need a Mac (macOS 13.3 or newer) and Apple's developer tools (`xcode-select --install`).

```bash
git clone https://github.com/arancool3000/aran-1-code.git
```

```bash
cd aran-1-code && ./build.sh install
```

Then open **Aran-1 Code** in Applications. Your code goes into the folder `Aran Code` in your home folder.

No Mac? `python3 server.py` prints an address that works in any browser.

## The AI is optional

Everything above works without one, except free questions, "build anything", and "explain more". To connect one, make the file `~/.config/aran1-code/ai.json`. Any OpenAI-style address works, also one on your own computer:

```json
{ "url": "http://127.0.0.1:1234/v1", "model": "the-name-of-your-model", "key": "" }
```

Add `"deep_model"` if a bigger one should do the planning.

## Private by design

- The app talks only to a small engine on your own Mac, with a key that is new every time it starts.
- What it knows about you stays in `~/.config/aran1-code` on your Mac.
- Pages you write run at an address of their own. They cannot reach the app or your files.
- If you connect an AI, your question and the open file go to the address you wrote down, and nowhere else.

## How it is built

No frameworks, and nothing to download.

| File | What |
|---|---|
| `App.swift` | the window, the menus |
| `server.py` | the engine: files, running programs, the time machine, the AI |
| `film.py` | slow motion |
| `mind.js` | what the app believes you know, and what comes next |
| `lessons.js`, `traps.js`, `learn.js`, `more-projects.js` | the lessons, the mistakes it knows, the projects |
| `editor.js`, `words.js` | the editor and its word list |
| `facts.js`, `patch.js` | checked facts for the AI, and putting its code into the right lines |
| `stage.js`, `run.js` | the live page, the console, slow motion on screen |
| `coach.js`, `projects.js`, `school.js`, `sky.js`, `side.js`, `files.js`, `talk.js`, `joy.js` | everything you see |

`mind.js` uses Bayesian knowledge tracing for ideas, and a list of its own for mistakes. That is how it tells a slip from a weak spot.

## Tests

```bash
./test.sh
```

It runs every exercise and its answer for real, and a robot that types, clicks and makes mistakes in the real app, in a window you never see. Two tests need [Node](https://nodejs.org).
