"""The engine, with an empty folder of its own. python3 test_server.py"""
import json, os, subprocess, sys, tempfile, time, urllib.request, urllib.error, shutil
D = os.path.dirname(os.path.abspath(__file__))
T = os.path.realpath(tempfile.mkdtemp())
bad = []


def ok(n, c, x=''):
    print('ok  ' if c else 'FAIL', n, '' if c else repr(x)[:500], flush=True)
    c or bad.append(n)


os.makedirs(T+'/c')
open(T+'/c/brain.py', 'w').write("def stream(ms,deep,n):\n    yield 'deep ' if deep else 'quick '\n    yield ms[-1]['content'][-30:]\n")
open(T+'/secret.py', 'w').write('no')

# a pretend pygame, so that the test needs no internet
import zipfile
os.makedirs(T+'/wheels')
with zipfile.ZipFile(T+'/wheels/pygame-9.9-py3-none-any.whl', 'w') as z:
    z.writestr('pygame.py', "import random\nhello = 'from a test'\n")
    z.writestr('pygame-9.9.dist-info/METADATA', 'Metadata-Version: 2.1\nName: pygame\nVersion: 9.9\n')
    z.writestr('pygame-9.9.dist-info/WHEEL', 'Wheel-Version: 1.0\nGenerator: test\nRoot-Is-Purelib: true\nTag: py3-none-any\n')
    z.writestr('pygame-9.9.dist-info/RECORD', '')
p = subprocess.Popen([sys.executable, D+'/server.py'], stdout=subprocess.PIPE, text=True, env=dict(os.environ, ARAN_CODE_CONF=T+'/c', ARAN_CODE_ROOT=T+'/r', ARAN_CODE_KEY='k'*20, ARAN_CODE_PIP=f'--no-index --find-links {T}/wheels', ARAN_CODE_TRASH=T+'/bin'))
U, _, K = p.stdout.readline().strip().partition('/#')


def q(path, b=None, key=K, **h):
    try:
        with urllib.request.urlopen(urllib.request.Request(U+path, json.dumps(b or {}).encode(), {'X-Key':key, 'Content-Type':'application/json', **h}), timeout=40) as r:
            t = r.read().decode()
            return r.status, json.loads(t) if t.startswith('{') else t
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        return e.code, json.loads(t) if t.startswith('{') else t


def go(name, say=(), wait=15):
    i = q('/run', {'name':name})[1]['id']
    at = 0
    o = ''
    said = list(say)
    t = time.time()
    while time.time()-t < wait:
        r = q('/hear', {'id':i, 'at':at})[1]
        o += r['text']
        at = r['at']
        if r['done']:
            return o, r['code']
        if said and o.endswith('? '):
            q('/tell', {'id':i, 'text':said.pop(0)})
    q('/stop', {'id':i})
    return o, 'late'


w = lambda n, t, **k:q('/write', {'name':n, 'text':t, **k})
try:
    ok('no key, no entry', q('/files', key='x')[0] == 403 and q('/files', key='')[0] == 403)
    ok('another website cannot use it', q('/files', Origin='https://evil.example')[0] == 403 and q('/files', Host='evil.example')[0] == 403)
    r = w('a.py', 'print("hi")\n')
    ok('write', r[0] == 200, r)
    ok('read', q('/read', {'name':'a.py'})[1]['text'] == 'print("hi")\n')
    ok('stays in the folder', all(q('/read', {'name':n})[0] == 400 for n in('../secret.py', '/etc/hosts', 'x/../../secret.py', '.x.py', '')) and w('../b.py', 'x')[0] == 400 and not os.path.exists(T+'/b.py'))
    os.symlink(T+'/secret.py', T+'/r/link.py')
    ok('not through a link either', q('/read', {'name':'link.py'})[0] == 400)
    os.remove(T+'/r/link.py')
    ok('only code files', w('run.sh', 'x')[0] == 400)
    s = q('/read', {'name':'a.py'})[1]['stamp']
    open(T+'/r/a.py', 'w').write('other\n')
    r = w('a.py', 'mine\n', stamp=s)
    ok('sees that it changed outside', r[0] == 400 and r[1]['error'] == 'changed', r)
    ok('a new file never writes over an old one', w('a.py', 'x', fresh=True)[0] == 400)
    w('a.py', 'print(1)\n')
    v = q('/past', {'name':'a.py'})[1]['at']
    ok('time machine', len(v) >= 2 and q('/past', {'name':'a.py', 'at':v[0]})[1]['text'] == 'print("hi")\n', v)
    w('b.py', 'n=input("Name? ")\nprint(f"hi {n} é")\n')
    o = go('b.py', ['Zoë'])
    ok('runs, asks and hears', o == ('Name? hi Zoë é\n', 0), o)
    w('c.py', 'x=1\nprint(y)\n')
    o = go('c.py')
    ok('errors come through', 'NameError' in o[0] and 'line 2' in o[0] and o[1] == 1, o)
    w('d.py', 'while True: print("x"*200)\n')
    i = q('/run', {'name':'d.py'})[1]['id']
    time.sleep(1.2)
    t = time.time()
    r = q('/stop', {'id':i})
    ok('stops an endless program', r[0] == 200 and time.time()-t < 4, time.time()-t)
    ok('and is still quick', (lambda t:q('/files')[0] == 200 and time.time()-t < 1)(time.time()))
    w('e.py', 'import turtle\nprint("ok")\n')
    o = go('e.py')
    ok('finds a Python with turtles', 'ok' in o[0], o)
    w('f.py', 'bag=["a"]\ndef add(x):\n    bag.append(x)\n    return len(bag)\nfor i in range(3):\n    n=add(i)\nprint(bag,n)\n')
    f = q('/film', {'name':'f.py'})[1]
    ok('slow motion', f['err'] is None and f['out'] == "['a', 0, 1, 2] 4\n" and any(s['f'] == 'add' and s['e'] == 'return' for s in f['steps']) and f['steps'][0]['l'] == 1, f)
    w('g.py', 'a=int(input("A? "))\nb=int(input("B? "))\nprint(a/b)\n')
    f = q('/film', {'name':'g.py', 'answers':['4', '2']})[1]
    ok('slow motion with answers', '2.0' in f['out'], f)
    f = q('/film', {'name':'g.py', 'answers':['4', '0']})[1]
    ok('slow motion shows the crash', f['err']['l'] == 3 and 'ZeroDivision' in f['err']['t'], f['err'])
    f = q('/film', {'name':'g.py'})[1]
    ok('slow motion without answers', f['err'] == 'wait', f)
    r = q('/try', {'code':'print(int(input())*2)', 'say':['21']})[1]
    ok('exercise', r == {'out':'42\n', 'err':'', 'late':False}, r)
    t = time.time()
    r = q('/try', {'code':'while True: print(1)'})[1]
    ok('endless exercise', r['late'] and time.time()-t < 7, time.time()-t)
    w('q.py', 'import random\nprint([random.randint(1, 99) for i in range(5)], random.random())\n')
    i = q('/run', {'name':'q.py', 'seed':77})[1]['id']
    o = q('/hear', {'id':i, 'at':0})[1]['text']
    f = q('/film', {'name':'q.py', 'seed':77})[1]
    ok('slow motion throws the same dice', len(o) > 10 and f['plain'].strip() == o.strip(), (o, f['plain']))
    f = q('/film', {'name':'g.py', 'answers':['4', '2']})[1]
    ok('and knows what was typed', f['plain'] == 'A? B? 2.0\n', f['plain'])
    w('game.py', 'import pygame\nprint(pygame.hello, pygame.random.randint(1, 99999))\n')
    o = go('game.py')
    ok('a tool that is missing', 'No module named' in o[0], o)
    r = q('/tool', {'name':'pygame'})
    ok('fetches a tool', r[0] == 200, r)
    i = q('/run', {'name':'game.py', 'seed':5})[1]['id']
    time.sleep(1)
    o = q('/hear', {'id':i, 'at':0})[1]['text']
    ok('and then it is there', o.startswith('from a test'), o)
    ok('only known tools', q('/tool', {'name':'evil'})[0] == 400 and q('/tool', {'name':'pygame; rm'})[0] == 400)
    f = q('/film', {'code':'x=1\nprint(x+1)'})[1]
    ok('slow motion of an example', f['out'] == '2\n' and len(f['steps']) == 2, f)
    w('h.py', 'x=0\nwhile True: x+=1\n')
    t = time.time()
    f = q('/film', {'name':'h.py'})[1]
    ok('slow motion of an endless loop ends', f['full'] and len(f['steps']) <= 3000 and time.time()-t < 9, (f['full'], time.time()-t))
    w('s.py', 'x = (1,\nprint(x\n')
    f = q('/film', {'name':'s.py'})[1]
    ok('slow motion of broken code', f['err']['l'] is not None, f)
    w('w/i.html', '<link href="s.css">')
    w('w/s.css', 'h1{}')
    open(T+'/r/w/p.png', 'wb').write(b'\x89PNG')
    r = q('/parts', {'name':'w/i.html', 'want':['s.css', 'p.png', '../../secret.py', 'http://x/y.css', 'no.js']})[1]['parts']
    ok('the parts of a page', set(r) == {'s.css', 'p.png'} and r['s.css']['text'] == 'h1{}' and r['p.png']['data'].startswith('data:image/png'), r)
    ok('rename keeps the past', q('/rename', {'name':'a.py', 'to':'z.py'})[0] == 200 and len(q('/past', {'name':'z.py'})[1]['at']) >= 2)
    ok('rename never writes over', q('/rename', {'name':'z.py', 'to':'b.py'})[0] == 400)
    ok('delete goes to the bin', q('/trash', {'name':'z.py'})[0] == 200 and os.path.exists(T+'/bin/z.py') and not os.path.exists(T+'/r/z.py'))
    q('/keep', {'state':{'a':[1, 'é']}})
    ok('remembers', q('/state')[1]['state'] == {'a':[1, 'é']})
    open(T+'/c/state.json', 'w').write('{broken')
    q('/keep', {'state':{'b':1}})
    ok('survives a broken memory', q('/state')[1]['state'] == {'b':1})
    u = q('/view', {'page':'<h1>é</h1>'})[1]['url']
    ok('a page has its own address', u.startswith('http://localhost:') and urllib.request.urlopen(u).read().decode() == '<h1>é</h1>')
    try:
        urllib.request.urlopen(u.replace('localhost', '127.0.0.1'))
        ok('and only there', False)
    except urllib.error.HTTPError as e:
        ok('and only there', e.code == 404)
    ok('a page cannot use the engine', q('/files', Origin=u.split('/view')[0])[0] == 403 and q('/files', Host=u.split('/')[2])[0] == 403)
    r = q('/ai', {'kind':'ask', 'text':'why?'})[1]
    ok('the AI answers', 'deep ' in r and 'why?' in r and '"done"' in r, r)
    ok('small checks go to the quick one', 'quick ' in q('/ai', {'kind':'check', 'text':'x'})[1])
    ok('unknown question', q('/ai', {'kind':'x'})[0] == 400)
    ok('names', [f['name'] for f in q('/files')[1]['files']][:2] == ['b.py', 'c.py'], q('/files'))
    ok('home folder is not a project', q('/root', {'path':'~'})[0] == 400 and q('/root', {'path':'/etc'})[0] == 400 and q('/root', {'path':'~/Library'})[0] == 400)


finally:
    p.terminate()
    shutil.rmtree(T, ignore_errors=True)


print('all good' if not bad else f'FAILED {bad}')
sys.exit(bool(bad))
