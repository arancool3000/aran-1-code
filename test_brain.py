"""A pretend AI for the tests: always the same answers, at once."""
import time
PLAN = ["## Shows a greeting\nHINT: Use print.\n```python\nprint(\"hi\")\n```\n\n", "## Counts to three\nHINT: A loop.\n```python\nfor i in range(3):\n    print(i)\n```\n\n", "## Says goodbye\nHINT: Print again.\n```\nprint(\"bye\")\n```\n\n"]
def stream(ms, deep, n):
    s, u = ms[0]['content'], ms[-1]['content']
    if 'Cut it into' in s:
        for p in PLAN:
            for i in range(0, len(p), 9): yield p[i:i + 9]
            time.sleep(.5)
    elif 'VERDICT' in s:
        step = u.split('step they are on: ')[-1]
        ok = ('big title' in step and 'heading' in u) or ('greeting' in step and 'print("hi")' in u.split('```')[1]) or ('Counts' in step and 'range' in u.split('```')[1])
        yield 'ASKS: x\nLINE: ' + ('<div role="heading">My way</div>  # my own way'.split('  #')[0] if 'big title' in step else 'print("hi")' if 'greeting' in step else 'for i in range(3):') + '\nDOES: y\nVERDICT: ' + ('YES' if ok else 'NO') + '\nMISSING: You still need a print.'
    elif 'asked to see the answer' in s: yield '```python\nprint("answer")\n```\nIt works because **print** shows it.'
    else:
        yield (None, 'I am waking up')
        time.sleep(2)
        yield 'Think about `range`. <b>not html</b> ' + ('deep' if deep else 'quick')
