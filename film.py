"""Slow motion: runs a program and writes down what happens at every line. film.py FILE ANSWERS.json OUT.json"""
import sys, json, io, builtins, reprlib, time, os, types
F, ANS, OUT = sys.argv[1:4]
F = os.path.abspath(F)
A = json.load(open(ANS))
STEPS = []
MAX = 3000
T0 = time.time()
HOLD = 6.0
R = reprlib.Repr()
R.maxstring = 80
R.maxother = 60
R.maxlist = R.maxtuple = R.maxset = R.maxdict = 12


class Out(io.StringIO):
    def isatty(s):
        return False


buf = Out()
real = sys.stdout


def show(v, deep=0):
    """A value as something that can be drawn: a text, a row of boxes, or pairs"""
    if isinstance(v, (list, tuple)) and deep < 1:
        return {'k':'list' if isinstance(v, list) else 'tuple', 'v':[show(x, deep+1) for x in v[:24]], 'n':len(v)}
    if isinstance(v, dict) and deep < 1:
        return {'k':'dict', 'v':[[R.repr(k), show(x, deep+1)] for k, x in list(v.items())[:16]], 'n':len(v)}
    if deep < 1 and hasattr(v, '__dict__') and type(v).__module__ == '__main__' and not isinstance(v, type):
        return {'k':'thing', 'c':type(v).__name__, 'v':[[k, show(x, deep+1)] for k, x in list(vars(v).items())[:12]]}
    try:
        t = R.repr(v)
    except Exception:
        t = '?'
    return {'k':'text' if isinstance(v, str) else 'number' if isinstance(v, (int, float)) and not isinstance(v, bool) else 'other', 'v':t[:120]}


SKIP = (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type, types.MethodType)


def names(d):
    return {k:show(v) for k, v in list(d.items()) if not k.startswith('__') and not isinstance(v, SKIP)}


class Stop(BaseException):
    pass


def note(f, ev, extra=None):
    if len(STEPS) >= MAX or time.time()-T0 > HOLD:
        raise Stop
    st = []
    g = f
    while g:
        if g.f_code.co_filename == F:
            st.append(g.f_code.co_name)
        g = g.f_back
    s = {'l':f.f_lineno, 'e':ev, 'o':buf.tell(), 'd':len(st), 'f':'' if f.f_code.co_name == '<module>' else f.f_code.co_name, 'g':names(f.f_globals)}
    if s['f']:
        s['v'] = names(f.f_locals)
    if extra is not None:
        s['r'] = extra
    STEPS.append(s)


def trace(f, ev, arg):
    if f.f_code.co_filename != F or f.f_code.co_name in('<listcomp>', '<genexpr>', '<dictcomp>', '<setcomp>', '<lambda>') and ev != 'call':
        return None
    if f.f_code.co_name.startswith('<') and f.f_code.co_name != '<module>':
        return None
    if ev == 'line':
        note(f, 'line')
    elif ev == 'return' and f.f_code.co_name != '<module>':
        note(f, 'return', show(arg))
    return trace


TYPED = []


def ask(p=''):
    buf.write(str(p))
    if not A:
        raise EOFError('no more answers')
    x = str(A.pop(0))
    TYPED.append((buf.tell(), len(x)+1))
    buf.write(x+'\n')
    return x


err = None
full = False
src = open(F, encoding='utf8').read()
g = {'__name__':'__main__', '__file__':F, '__builtins__':builtins}
builtins.input = ask
sys.stdout = buf
sys.path.insert(0, os.path.dirname(F))
sys.argv = [F]
time_sleep = time.sleep
time.sleep = lambda s:None
sys.setrecursionlimit(400)
try:
    code = compile(src, F, 'exec')
    sys.settrace(trace)
    exec(code, g)


except Stop:
    full = True


except SystemExit:
    pass


except EOFError:
    err = 'wait'


except BaseException as e:
    sys.settrace(None)
    tb = e.__traceback__
    l = getattr(e, 'lineno', None)
    while tb:
        if tb.tb_frame.f_code.co_filename == F:
            l = tb.tb_lineno
        tb = tb.tb_next
    err = {'t':f'{type(e).__name__}: {e}', 'l':l}


finally:
    sys.settrace(None)
    sys.stdout = real


# only what changed is kept: small and quick

last = {}
lastv = {}
D = []
for s in STEPS:
    n = s.pop('g')
    s['g'] = {k:v for k, v in n.items() if last.get(k) != v}
    gone = [k for k in last if k not in n]
    if gone:
        s['x'] = gone
    last = n
    D.append(s)


plain = buf.getvalue()  # the same without what was typed: that is what the real program said
for at, n in reversed(TYPED):
    plain = plain[:at]+plain[at+n:]
json.dump({'steps':D, 'out':buf.getvalue()[:60000], 'plain':plain[:60000], 'err':err, 'full':full, 'end':{k:v for k, v in names(g).items()}}, open(OUT, 'w'))
