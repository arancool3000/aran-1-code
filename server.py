#!/usr/bin/env python3

"""Aran-1 Code: the engine behind the window. Only this computer can reach it, and only with the key the window got when it started.
Keeps the files, runs programs, remembers what was learned, and passes questions to the AI."""
import hashlib, hmac, importlib.util, json, mimetypes, os, re, secrets, shutil, signal, subprocess, sys, tempfile, threading, time, base64
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
HERE = os.path.dirname(os.path.abspath(__file__))
CONF = os.path.expanduser(os.environ.get('ARAN_CODE_CONF', '~/.config/aran1-code'))
os.makedirs(CONF, exist_ok=True)
KEY = os.environ.get('ARAN_CODE_KEY') or secrets.token_urlsafe(24)
ROOT = [os.path.realpath(os.path.expanduser(os.environ.get('ARAN_CODE_ROOT', '~/Aran Code')))]
os.makedirs(ROOT[0], exist_ok=True)
KINDS = ('.py', '.html', '.htm', '.css', '.js', '.txt', '.md', '.json', '.csv', '.svg')
LOOKS = KINDS+('.png', '.jpg', '.jpeg', '.gif', '.webp', '.mp3', '.wav')
BIG = 2000000
W = threading.Lock()


class Bad(Exception):
    pass


def place(name, new=False):
    """A file name from the window -> a real path, never outside the folder"""
    if not isinstance(name, str) or not name.strip() or len(name) > 200 or '\0' in name or name.startswith('/') or any(p in('', '.', '..') or p.startswith('.') for p in name.split('/')):
        raise Bad('That name does not work.')
    p = os.path.realpath(os.path.join(ROOT[0], name))
    if os.path.commonpath([p, ROOT[0]]) != ROOT[0] or p == ROOT[0]:
        raise Bad('That is outside the folder.')
    if not p.lower().endswith(KINDS):
        raise Bad('Use a name that ends in .py, .html, .css or .js')
    if not new and not os.path.isfile(p):
        raise Bad(f'{name} is not there any more.')
    return p


def files():
    o = []
    for d, ds, fs in os.walk(ROOT[0]):
        deep = os.path.relpath(d, ROOT[0]).count('/')+(d != ROOT[0])
        ds[:] = sorted(x for x in ds if not x.startswith('.') and x not in('node_modules', '__pycache__', 'venv', 'build', 'dist') and not x.endswith('.app')) if deep < 2 else []
        for f in sorted(fs):
            if f.lower().endswith(LOOKS) and not f.startswith('.'):
                p = os.path.join(d, f)
                try:
                    s = os.stat(p)
                except OSError:
                    continue
                o.append({'name':os.path.relpath(p, ROOT[0]), 'size':s.st_size, 'at':s.st_mtime, 'open':f.lower().endswith(KINDS) and s.st_size < BIG})
            if len(o) >= 600:
                return o
    return o


stamp = lambda t:hashlib.sha256(t.encode()).hexdigest()[:16]


def past(p):
    return os.path.join(CONF, 'past', hashlib.sha256(p.encode()).hexdigest()[:20])


def keep(p, text, why=''):
    """The time machine: a copy of every version, thinned out as it gets older"""
    d = past(p)
    os.makedirs(d, exist_ok=True)
    L = sorted(os.listdir(d))
    now = int(time.time()*1000)
    if L:
        with open(os.path.join(d, L[-1]), encoding='utf8') as f:
            if f.read() == text:
                return
        if now-int(L[-1].split('.')[0]) < 20000 and len(L) > 1 and not why:
            os.remove(os.path.join(d, L.pop()))  # while typing: one copy for each 20 seconds
    with open(os.path.join(d, f'{now}.txt'), 'w', encoding='utf8') as f:
        f.write(text)
    L = sorted(os.listdir(d))
    while len(L) > 120:
        a = [int(x.split('.')[0]) for x in L]
        i = min(range(1, len(L)-10), key=lambda i:a[i+1]-a[i-1])
        os.remove(os.path.join(d, L.pop(i)))


def read(name):
    p = place(name)
    if os.path.getsize(p) > BIG:
        raise Bad('This file is too big to edit here.')
    try:
        with open(p, encoding='utf8', newline='') as f:
            t = f.read()
    except UnicodeDecodeError:
        raise Bad('This is not a text file.')
    return {'text':t.replace('\r\n', '\n'), 'stamp':stamp(t)}


def write(b):
    p = place(b['name'], True)
    t = b['text']
    if not isinstance(t, str) or len(t) > BIG:
        raise Bad('That is too big.')
    with W:
        if os.path.exists(p):
            with open(p, encoding='utf8', errors='replace', newline='') as f:
                old = f.read()
            if b.get('stamp') and stamp(old) != b['stamp'] and old != t:
                raise Bad('changed')  # somebody else changed it meanwhile: the window asks what to do
            if b.get('fresh'):
                raise Bad('There is already a file with that name.')
            if not os.path.isdir(past(p)):
                keep(p, old, 'first')
        os.makedirs(os.path.dirname(p), exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=os.path.dirname(p), prefix='.save-')
        with os.fdopen(fd, 'w', encoding='utf8', newline='') as f:
            f.write(t)
        os.chmod(tmp, (os.stat(p).st_mode&0o777) if os.path.exists(p) else 0o644)
        os.replace(tmp, p)
        keep(p, t)
    return {'stamp':stamp(t)}


def rename(b):
    a, z = place(b['name']), place(b['to'], True)
    if os.path.exists(z) and not os.path.samefile(a, z):
        raise Bad('There is already a file with that name.')
    os.makedirs(os.path.dirname(z), exist_ok=True)
    os.rename(a, z)
    if os.path.isdir(past(a)) and not os.path.isdir(past(z)):
        os.rename(past(a), past(z))
    return {}


def bin_(b):
    p = place(b['name'])
    T = os.environ.get('ARAN_CODE_TRASH') or os.path.expanduser('~/.Trash')
    os.makedirs(T, exist_ok=True)
    n, e = os.path.splitext(os.path.basename(p))
    z = os.path.join(T, n+e)
    i = 2
    while os.path.exists(z):
        z = os.path.join(T, f'{n} {i}{e}')
        i += 1
    shutil.move(p, z)
    return {}


def versions(b):
    d = past(place(b['name']))
    L = sorted(os.listdir(d)) if os.path.isdir(d) else []
    if b.get('at'):
        if f"{int(b['at'])}.txt" not in L:
            raise Bad('That moment is gone.')
        with open(os.path.join(d, f"{int(b['at'])}.txt"), encoding='utf8') as f:
            return {'text':f.read()}
    return {'at':[int(x.split('.')[0]) for x in L]}


# ---- running programs

PY = []


def pythons():
    if not PY:
        c = sorted((os.path.join(d, f) for d in('/opt/homebrew/bin', '/usr/local/bin', '/Library/Frameworks/Python.framework/Versions/Current/bin') if os.path.isdir(d) for f in os.listdir(d) if re.fullmatch(r'python3\.\d+', f)), key=lambda p:-int(p.rsplit('.', 1)[1]))
        PY.extend(x for x in c[:1]+[BOX+'/bin/python']+c[1:]+['/usr/bin/python3', sys.executable] if os.path.exists(x))
    return PY


CAN = {}


def python(code):
    """The newest Python, unless the program wants something only another one has (windows and turtles need tkinter)"""
    need = [m for m in re.findall(r'^\s*(?:import|from)\s+(\w+)', code, re.M) if m not in sys.builtin_module_names][:12]
    for p in pythons():
        k = (p, tuple(sorted(set(need))))
        if k not in CAN:
            try:
                CAN[k] = subprocess.run([p, '-c', 'import importlib.util as u,sys;sys.exit(any(u.find_spec("_tkinter" if m in("tkinter","turtle") else m) is None for m in sys.argv[1:]))', *need], timeout=8, capture_output=True).returncode == 0
            except (OSError, subprocess.TimeoutExpired):
                CAN[k] = False
        if CAN[k]:
            return p
    return pythons()[0]


# the same dice again: a program that uses chance gets a number to start from, so that slow motion can show exactly the run you saw
SEED = os.path.join(CONF, 'seed')
os.makedirs(SEED, exist_ok=True)
with open(SEED+'/usercustomize.py', 'w') as _f:
    _f.write("import os\n_s = os.environ.pop('ARAN_SEED', '')\nif _s:\n    import random\n    random.seed(int(_s))\n")


def dice(env, src, seed):
    if seed is not None and re.search(r'^\s*(?:import|from)\s+random\b', src, re.M):
        env['ARAN_SEED'] = str(int(seed))
        env['PYTHONPATH'] = os.pathsep.join(x for x in(SEED, env.get('PYTHONPATH')) if x)
    return env


# tools that do not come with Python. Only these, by their right names: a typing mistake must never install something else
TOOLS = {'pygame': 'pygame', 'requests': 'requests', 'numpy': 'numpy', 'PIL': 'pillow', 'matplotlib': 'matplotlib', 'flask': 'flask', 'rich': 'rich', 'colorama': 'colorama', 'bs4': 'beautifulsoup4', 'pandas': 'pandas', 'pyfiglet': 'pyfiglet'}
BOX = os.path.join(CONF, 'tools')


def tool(b):
    """Gets a tool from pypi.org, into a folder of this app. Your own Python stays as it is"""
    pkg = TOOLS.get(b['name'])
    if not pkg:
        raise Bad('I do not know that tool.')
    py = BOX+'/bin/python'
    try:
        if not os.path.exists(py):
            base = next((p for p in pythons() if p != '/usr/bin/python3'), pythons()[0])
            subprocess.run([base, '-m', 'venv', BOX], check=True, capture_output=True, timeout=120)
            for d in os.listdir(BOX+'/lib'):
                with open(f'{BOX}/lib/{d}/site-packages/aran_seed.pth', 'w') as f:
                    f.write("import os, random; os.environ.get('ARAN_SEED') and random.seed(int(os.environ.pop('ARAN_SEED')))\n")
        subprocess.run([py, '-m', 'pip', 'install', '--disable-pip-version-check', '-q', *os.environ.get('ARAN_CODE_PIP', '').split(), pkg], check=True, capture_output=True, timeout=600)
    except subprocess.CalledProcessError as e:
        raise Bad('It did not work: '+((e.stderr or b'').decode('utf8', 'replace').strip().split('\n') or ['?'])[-1][:200])
    except subprocess.TimeoutExpired:
        raise Bad('That took too long. Is the internet there?')
    PY.clear()
    CAN.clear()
    return {}


RUNS = {}


class Run:
    """One program that runs: what it says, what it is told"""
    def __init__(s, name, seed=None):
        p = place(name)
        s.id = secrets.token_hex(6)
        s.t0 = time.time()
        s.out = ''
        s.cut = 0
        s.code = None
        s.said = []
        s.cv = threading.Condition()
        with open(p, encoding='utf8', errors='replace') as f:
            src = f.read()
        env = dict(os.environ, PYTHONUNBUFFERED='1', PYTHONIOENCODING='utf-8', PYTHONDONTWRITEBYTECODE='1')
        [env.pop(k, None) for k in list(env) if k.startswith('ARAN_CODE')]
        dice(env, src, seed)
        s.p = subprocess.Popen([python(src), '-u', p], cwd=os.path.dirname(p), stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, start_new_session=True, env=env)
        threading.Thread(target=s.listen, daemon=True).start()

    def listen(s):
        import codecs
        d = codecs.getincrementaldecoder('utf-8')('replace')
        fd = s.p.stdout.fileno()
        while True:
            try:
                x = os.read(fd, 65536)
            except OSError:
                x = b''
            if not x:
                break
            with s.cv:
                s.out += d.decode(x)
                if len(s.out) > 400000:
                    n = len(s.out)-300000
                    s.out = s.out[n:]
                    s.cut += n  # an endless print must not fill the memory
                s.cv.notify_all()
            if len(x) > 30000:
                time.sleep(.01)
        s.code = s.p.wait()
        with s.cv:
            s.cv.notify_all()

    def hear(s, at, wait=20):
        with s.cv:
            if s.cut+len(s.out) <= at and s.code is None:
                s.cv.wait(wait)
            a = max(0, at-s.cut)
            return {'text':s.out[a:], 'at':s.cut+len(s.out), 'done':s.code is not None and s.cut+len(s.out) >= at, 'code':s.code, 'time':round(time.time()-s.t0, 2)}

    def tell(s, t):
        s.said.append(t)
        try:
            s.p.stdin.write((t+'\n').encode())
            s.p.stdin.flush()
        except (OSError, ValueError):
            pass

    def stop(s):
        for sig in(signal.SIGTERM, signal.SIGKILL):
            if s.p.poll() is None:
                try:
                    os.killpg(s.p.pid, sig)
                except OSError:
                    pass
                try:
                    s.p.wait(1)
                except subprocess.TimeoutExpired:
                    pass


def run(b):
    for r in list(RUNS.values()):
        r.stop()
    RUNS.clear()
    r = Run(b['name'], b.get('seed'))
    RUNS[r.id] = r
    return {'id':r.id}


def the(b):
    r = RUNS.get(b.get('id'))
    if not r:
        raise Bad('That program is not running.')
    return r


def film(b):
    """Slow motion: the same program again, with every step written down"""
    d = tempfile.mkdtemp()
    try:
        if b.get('code') is not None:  # an example from a lesson, in an empty folder of its own
            os.mkdir(d+'/w')
            p = d+'/w/p.py'
            with open(p, 'w', encoding='utf8') as f:
                f.write(str(b['code'])[:20000])
        else:
            p = place(b['name'])
        with open(p, encoding='utf8') as f:
            src = f.read()
        with open(d+'/a.json', 'w') as f:
            json.dump([str(x) for x in b.get('answers') or []][:500], f)
        q = subprocess.Popen([python(src), os.path.join(HERE, 'film.py'), p, d+'/a.json', d+'/o.json'], cwd=os.path.dirname(p), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, start_new_session=True, env=dice(dict(os.environ), src, b.get('seed')))
        try:
            e = q.communicate(timeout=12)[1].decode('utf8', 'replace')
        except subprocess.TimeoutExpired:
            os.killpg(q.pid, signal.SIGKILL)
            q.communicate()
            raise Bad('This program takes too long for slow motion.')
        if not os.path.exists(d+'/o.json'):
            raise Bad('Slow motion did not work: '+(e.strip().split('\n') or ['?'])[-1][:200])
        with open(d+'/o.json') as f:
            return json.load(f)
    finally:
        shutil.rmtree(d, ignore_errors=True)


def try_(b):
    """An exercise: a small program in an empty folder of its own, four seconds at most"""
    d = tempfile.mkdtemp()
    try:
        with open(d+'/p.py', 'w', encoding='utf8') as f:
            f.write(str(b['code'])[:20000])
        q = subprocess.Popen([pythons()[0], 'p.py'], cwd=d, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, start_new_session=True, env=dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONDONTWRITEBYTECODE='1'))
        o = [b'', b'']
        late = False
        def pull(i, h):
            while True:
                x = h.read1(65536)
                if not x:
                    return
                if len(o[i]) < 200000:
                    o[i] += x
        T = [threading.Thread(target=pull, args=x, daemon=True) for x in((0, q.stdout), (1, q.stderr))]
        [t.start() for t in T]
        try:
            q.stdin.write(('\n'.join(map(str, b.get('say') or []))+'\n').encode())
            q.stdin.close()
        except OSError:
            pass
        try:
            q.wait(4)
        except subprocess.TimeoutExpired:
            late = True
        try:
            os.killpg(q.pid, signal.SIGKILL)
        except OSError:
            pass
        q.wait()
        [t.join(1) for t in T]
        return {'out':o[0].decode('utf8', 'replace')[:20000], 'err':o[1].decode('utf8', 'replace')[-4000:], 'late':late}
    finally:
        shutil.rmtree(d, ignore_errors=True)


def parts(b):
    """The files a page uses, from its own folder, so that the live view can show it whole"""
    base = os.path.dirname(b['name'])
    o = {}
    for n in (b.get('want') or [])[:60]:
        if not isinstance(n, str) or re.match(r'[a-z]+:|//|/|#', n, re.I):
            continue
        q = os.path.normpath(os.path.join(base, n.split('?')[0].split('#')[0]))
        p = os.path.realpath(os.path.join(ROOT[0], q))
        if os.path.commonpath([p, ROOT[0]]) != ROOT[0] or '/.' in p[len(ROOT[0]):] or not os.path.isfile(p) or os.path.getsize(p) > 8000000 or not p.lower().endswith(LOOKS+('.woff2', '.woff', '.ttf', '.ogg', '.mp4')):
            continue
        with open(p, 'rb') as f:
            d = f.read()
        o[n] = {'text':d.decode('utf8', 'replace'), 'file':os.path.relpath(p, ROOT[0])} if p.lower().endswith(('.css', '.js')) else {'data':f'data:{mimetypes.guess_type(p)[0] or "application/octet-stream"};base64,'+base64.b64encode(d).decode()}
    return {'parts':o}


def save_state(b):
    with W:
        t = json.dumps(b['state'], ensure_ascii=False)
        if len(t) > BIG:
            raise Bad('too big')
        with open(CONF+'/state.new', 'w', encoding='utf8') as f:
            f.write(t)
        if os.path.exists(CONF+'/state.json'):
            shutil.copy2(CONF+'/state.json', CONF+'/state.before')
        os.replace(CONF+'/state.new', CONF+'/state.json')
    return {}


def load_state(b):
    for f in('state.json', 'state.before'):
        try:
            with open(f'{CONF}/{f}', encoding='utf8') as h:
                return {'state':json.load(h)}
        except (OSError, ValueError):
            pass
    return {'state':{}}


def root(b):
    p = os.path.realpath(os.path.expanduser(b['path']))
    h = os.path.realpath(os.path.expanduser('~'))
    if not os.path.isdir(p) or os.path.commonpath([p, h]) != h or p == h or '/.' in p[len(h):] or p.startswith(h+'/Library'):
        raise Bad('Choose a folder inside your home folder.')
    ROOT[0] = p
    return about(b)


def about(b):
    return {'root':ROOT[0].replace(os.path.expanduser('~'), '~', 1), 'name':os.path.basename(ROOT[0]), 'python':'.'.join(re.findall(r'\d+', os.path.basename(pythons()[0]))) or '3', 'ai':brain() is not None, 'tools':sorted(TOOLS)}


# ---- the AI. brain.py in the settings folder says who answers; without it, any OpenAI-style address in ai.json works

BR = [None, False]


def brain():
    if not BR[1]:
        BR[1] = True
        p = CONF+'/brain.py'
        if os.path.exists(p):
            s = importlib.util.spec_from_file_location('brain', p)
            m = importlib.util.module_from_spec(s)
            s.loader.exec_module(m)
            BR[0] = m.stream
        elif os.path.exists(CONF+'/ai.json'):
            c = json.load(open(CONF+'/ai.json'))
            def stream(ms, deep, n):
                import urllib.request
                q = urllib.request.Request(c['url'].rstrip('/')+'/chat/completions', json.dumps({'model':c.get('deep_model' if deep else 'model') or c['model'], 'messages':ms, 'stream':True, 'max_tokens':n}).encode(), {'Content-Type':'application/json', 'Authorization':'Bearer '+c.get('key', '')})
                with urllib.request.urlopen(q, timeout=180) as r:
                    for l in r:
                        if l.startswith(b'data: ') and b'[DONE]' not in l:
                            x = (json.loads(l[6:]).get('choices') or [{}])[0].get('delta', {}).get('content')
                            if x:
                                yield x
            BR[0] = stream
    return BR[0]


WHO = 'You are Aran-1, a warm, quick coding teacher inside a code editor. Your student is a beginner to intermediate in Python and new to HTML, CSS and JavaScript. Use short, plain words and short sentences. No jargon without saying what it means. Only when Python has a real twin for it (print and console.log, a list and an array, def and function), name that twin. Otherwise do not mention Python. Never flatter, never say "great question". '
OWN = 'The student wants to feel that they do it themselves. Do not give finished code for their task: say what to think about, or show a shape with ____ for the parts they should fill in. '
ASKS = {'explain':(WHO+'Explain the marked code in 2 to 4 short sentences: what it does here, and the one idea worth remembering. No code block unless it is one line.', 220, True), 'why':(WHO+OWN+'Their program failed. In at most 3 short sentences: where, why, and what to look at. Do not write the corrected line.', 200, True), 'nudge':(WHO+OWN+'Give one small hint for their next step, one or two sentences.', 120, False), 'ask':(WHO+OWN+'Answer in at most 3 short sentences, then one tiny example of the idea if it helps, with other names than theirs.', 420, True), 'deep':(WHO+OWN+'Think carefully. Answer clearly in at most 12 short sentences, with a small example if it helps.', 900, True), 'show':(WHO+'The student asked to see the answer. Give only the lines to add or change, in one code block, at most 15 lines, then one sentence that says why it works.', 500, True), 'check':('You check if the code of a beginner already does what one step of a project asks. Be strict: code that is missing is missing. Use exactly this form:\nASKS: what the step asks for, in a few words\nLINE: copy the one line of their code that does it, letter by letter, or write NONE\nDOES: what that line really does, in a few words\nVERDICT: YES if it does what the step asks, otherwise NO\nMISSING: if NO, what they still have to add, one short friendly sentence without code', 170, False), 'plan':('You plan a small project for a beginner who types every line. Cut it into 6 to 9 tiny steps. Every step adds 1 to 6 lines and gives something new to see or to try. Everything stays in ONE file. Write only this, for every step:\n\n## what happens after this step, one short sentence that starts with a verb\nHINT: one or two short sentences that help to find it, without code\n```\nonly the new lines of this step\n```\n\nStart with the smallest thing that can be seen. Later steps only add lines; say in the hint where they go. All steps together must be a program that works. The first step has at most 3 lines. In a web page leave out <!DOCTYPE>, <html>, <head> and <body>, use plain things like div, p and button, never canvas, and put each new piece of CSS or JavaScript in the <style> or <script> that is already there. No introduction and no end.', 1700, True),}


def ai(b):
    k = b.get('kind')
    s, n, deep = ASKS[k]
    ms = [{'role':'system', 'content':s}]
    cut = lambda t, m:t if len(t) <= m else t[:m//2]+'\n[...]\n'+t[-m//2:]
    for q, a in (b.get('before') or [])[-3:]:
        ms += [{'role':'user', 'content':str(q)[:1500]}, {'role':'assistant', 'content':str(a)[:1500]}]
    t = ''
    if b.get('code'):
        t += f"The file {b.get('name','')}:\n```\n{cut(b['code'],7000)}\n```\n"
    if b.get('part'):
        t += f"Marked:\n```\n{cut(b['part'],3000)}\n```\n"
    if b.get('step'):
        t += f"The step they are on: {b['step'][:600]}\n"
    if b.get('error'):
        t += f"What the program said:\n{cut(b['error'],1800)}\n"
    ms.append({'role':'user', 'content':(t+(b.get('text') or '')[:4000]).strip() or 'Hello'})
    return brain()(ms, deep or bool(b.get('deep')), n)


VIEW = {}


def view(b):
    """The page somebody writes gets an address of its own (localhost, not 127.0.0.1). For the browser that is another website: it can never reach the app or the key"""
    i = secrets.token_urlsafe(18)
    VIEW[i] = str(b['page']).encode('utf8', 'replace')
    while len(VIEW) > 24:
        VIEW.pop(next(iter(VIEW)))
    return {'url':f'http://localhost:{PORT}/view/{i}'}


DO = {'/view':view, '/files':lambda b:{'files':files()}, '/read':lambda b:read(b['name']), '/write':write, '/rename':rename, '/trash':bin_, '/past':versions, '/run':run, '/hear':lambda b:the(b).hear(int(b.get('at', 0))), '/tell':lambda b:the(b).tell(str(b['text'])[:20000]) or {}, '/stop':lambda b:the(b).stop() or {}, '/film':film, '/try':try_, '/tool':tool, '/where':lambda b:{'path':place(b['name'])}, '/parts':parts, '/state':load_state, '/keep':save_state, '/root':root, '/about':about}
# what the window may load: the page, its look, and every script that lies next to this file
PAGE = {'/': 'app.html', '/app.css': 'app.css'}
for _f in os.listdir(HERE):
    if _f.endswith('.js') and not _f.startswith('test_') or _f == 'test_ui.js' and os.environ.get('ARAN_CODE_TEST'):
        PAGE['/' + _f] = _f


class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a):
        pass

    def send(s, code, d, t='application/json'):
        d = d if isinstance(d, bytes) else json.dumps(d).encode()
        s.send_response(code)
        s.send_header('Content-Type', t)
        s.send_header('Content-Length', str(len(d)))
        s.send_header('Cache-Control', 'no-store')
        s.send_header('X-Content-Type-Options', 'nosniff')
        s.send_header('Referrer-Policy', 'no-referrer')
        s.end_headers()
        s.wfile.write(d)

    def mine(s):
        h = (s.headers.get('Host') or '').lower()
        o = s.headers.get('Origin')
        return h == f'127.0.0.1:{PORT}' and (o is None or o == f'http://127.0.0.1:{PORT}')

    def do_GET(s):
        if s.path.startswith('/view/'):
            d = VIEW.get(s.path[6:]) if (s.headers.get('Host') or '').lower() == f'localhost:{PORT}' else None
            return s.send(200 if d is not None else 404, d or b'', 'text/html; charset=utf-8')
        f = PAGE.get(urlsplit(s.path).path)
        if not s.mine() or not f:
            return s.send(404, b'', 'text/plain')
        with open(os.path.join(HERE, f), 'rb') as h:
            s.send(200, h.read(), (mimetypes.guess_type(f)[0] or 'text/plain')+'; charset=utf-8')

    def do_POST(s):
        n = int(s.headers.get('Content-Length') or 0)
        if n > 40000000:
            s.close_connection = True
            return s.send(413, {'error':'too big'})
        d = s.rfile.read(n)
        if not s.mine() or not hmac.compare_digest(s.headers.get('X-Key') or '', KEY):
            return s.send(403, {'error':'no'})
        try:
            b = json.loads(d or b'{}')
            if s.path == '/ai':
                return s.talk(b)
            if s.path not in DO:
                return s.send(404, {'error':'?'})
            s.send(200, DO[s.path](b))
        except Bad as e:
            s.send(400, {'error':str(e)})
        except (BrokenPipeError, ConnectionResetError):
            pass
        except (KeyError, TypeError, ValueError) as e:
            s.send(400, {'error':'That did not work.', 'more':repr(e)[:200]})
        except OSError as e:
            s.send(500, {'error':e.strerror or 'That did not work.'})

    def talk(s, b):
        if b.get('kind') not in ASKS:
            return s.send(400, {'error':'?'})
        s.send_response(200)
        s.send_header('Content-Type', 'text/event-stream')
        s.send_header('X-Content-Type-Options', 'nosniff')  # or Safari's engine waits for more before it shows anything
        s.send_header('Cache-Control', 'no-store')
        s.send_header('Connection', 'close')
        s.end_headers()
        s.close_connection = True
        w = lambda x:(s.wfile.write(b'data: '+json.dumps(x).encode()+b'\n\n'), s.wfile.flush())
        try:
            if not brain():
                w({'error':'No AI is set up yet.'})
                return
            for x in ai(b):
                w({'note':x[1]} if isinstance(x, tuple) else {'t':x})
            w({'done':1})
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            try:
                w({'error':str(e)[:200] or 'Aran-1 cannot be reached right now.'})
            except OSError:
                pass


class S(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64

    def handle_error(s, request, address):
        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):  # a page that closes early is nothing to worry about
            super().handle_error(request, address)


if __name__ == '__main__':
    srv = S(('127.0.0.1', int(os.environ.get('ARAN_CODE_PORT', '0'))), H)
    PORT = srv.server_port
    print(f'http://127.0.0.1:{PORT}/#{KEY}', flush=True)
    up = os.getppid()
    def watch():  # the window is gone: leave too
        while os.environ.get('ARAN_CODE_CHILD'):
            time.sleep(1)
            if os.getppid() != up:
                [r.stop() for r in RUNS.values()]
                os._exit(0)
    threading.Thread(target=watch, daemon=True).start()
    def bye(*a):
        [r.stop() for r in RUNS.values()]
        os._exit(0)
    signal.signal(signal.SIGTERM, bye)
    signal.signal(signal.SIGINT, bye)
    threading.Thread(target=pythons, daemon=True).start()
    srv.serve_forever()
