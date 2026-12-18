#!/usr/bin/env python3
"""Lays the engine (src/engine.js, run in Chrome without a window) next to the full count of src/count.py.

For every board in the list: random positions (a random order of the lines, cut off at a random point) are solved
by the engine, and every value must equal the value in the table of the count. Then the engine's moves at level 6 are
checked: on a small board the move it picks must be one of the best.

    python3 src/test_engine.py            boards up to 2 x 3, and 3 x 3 when its table is there
    python3 src/test_engine.py --big      also 2 x 4 (makes its table first, about a minute)"""
import json, os, random, sys, time
H = os.path.dirname(os.path.abspath(__file__))
for k in (os.path.join(H, 'kit'), os.path.join(H, '..', '..', 'sly-kit', 'kit')):
    if os.path.isdir(k):
        sys.path.insert(0, k)
        break
import check            # the Chrome driver of the kit
import count

TABLES = os.environ.get('DB_TABLES', os.path.join(H, '..', 'tables'))


def table(R, C):
    p = os.path.join(TABLES, '%dx%d.bin' % (R, C))
    if os.path.exists(p):
        return open(p, 'rb').read()
    if (R + 1) * C + R * (C + 1) > 22:
        return None
    os.makedirs(TABLES, exist_ok=True)
    return bytes(count.solve(R, C, p))


def main():
    big = '--big' in sys.argv
    boards = [(1, 1), (1, 2), (2, 2), (1, 3), (2, 3), (1, 4), (1, 5), (3, 1), (3, 2)] + ([(2, 4)] if big else []) + [(3, 3)]
    ch = check.Chrome()
    fails = 0
    try:
        target = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
        s = ch.call('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']
        ch.call('Runtime.enable', session=s)

        def js(expr, timeout=600):
            r = ch.call('Runtime.evaluate', {'expression': expr, 'awaitPromise': True, 'returnByValue': True}, session=s, timeout=timeout)
            if 'exceptionDetails' in r:
                d = r['exceptionDetails']
                raise RuntimeError((d.get('exception') or {}).get('description') or d.get('text', 'error'))
            return r['result'].get('value')
        js(open(os.path.join(H, 'engine.js'), encoding='utf-8').read() + '\nwindow.X = DotsBoxesEngine(); 1')
        rng = random.Random(7)
        for R, C in boards:
            V = table(R, C)
            if V is None:
                print('  skip %dx%d: no table (run python3 src/count.py %d %d %s/%dx%d.bin)' % (R, C, R, C, TABLES, R, C))
                continue
            E = (R + 1) * C + R * (C + 1)
            n = 4000 if E <= 17 else 1500
            games = []
            for _ in range(n):
                order = list(range(E)); rng.shuffle(order)
                games.append(order[:rng.randint(0, E - 1)])
            t = time.time()
            got = js('(() => { const out = []; for (const g of %s) { X.set(%d, %d, g); out.push(X.solve(20000)); } return out; })()' % (json.dumps(games), R, C))
            bad = []
            for g, v in zip(games, got):
                mask = 0
                for e in g:
                    mask |= 1 << e
                if v is None or v != V[mask] - 64:
                    bad.append((g, v, V[mask] - 64))
            print('  %s %dx%d: %d positions solved, %d differ from the count (%.1f s)%s' % (
                'ok  ' if not bad else 'FAIL', R, C, len(games), len(bad), time.time() - t,
                '' if not bad else ': first ' + json.dumps(bad[0])))
            fails += len(bad)
            # the move the engine picks must be one of the best
            t = time.time()
            picks = js('(() => { const out = []; for (const g of %s) { X.set(%d, %d, g); const r = X.think({ level: 6, ms: 3000 }); out.push(r ? [r.move, r.exact] : [-1, true]); } return out; })()' % (json.dumps(games[:400]), R, C))
            badm = []
            exact = 0
            for g, (m, ex) in zip(games[:400], picks):
                if not ex:
                    continue
                exact += 1
                mask = 0
                for e in g:
                    mask |= 1 << e
                best = -99
                vals = {}
                for e in range(E):
                    if mask >> e & 1:
                        continue
                    nm = mask | 1 << e
                    got_ = sum(1 for b in count_boxes(R, C) if (nm & b) == b and (mask & b) != b)
                    v = got_ + V[nm] - 64 if got_ else -(V[nm] - 64)
                    vals[e] = v
                    best = max(best, v)
                if vals.get(m, -99) != best:
                    badm.append((g, m, vals.get(m), best))
            print('  %s %dx%d: the engine\'s move is one of the best in %d of %d positions it called exact (%.1f s)%s' % (
                'ok  ' if not badm else 'FAIL', R, C, exact - len(badm), exact, time.time() - t, '' if not badm else ': first ' + json.dumps(badm[0])))
            fails += len(badm)
        t = time.time()
        r = js('(() => { X.set(3, 3, []); return X.solve(60000); })()')
        print('  3x3 from the empty board:', r, 'boxes for the first player (%.1f s)' % (time.time() - t))
    finally:
        ch.close()
    print('all good' if not fails else 'NOT good: %d differences' % fails)
    return fails == 0


_boxes = {}
def count_boxes(R, C):
    if (R, C) not in _boxes:
        Hn = (R + 1) * C
        _boxes[(R, C)] = [1 << (r * C + c) | 1 << ((r + 1) * C + c) | 1 << (Hn + r * (C + 1) + c) | 1 << (Hn + r * (C + 1) + c + 1)
                          for r in range(R) for c in range(C)]
    return _boxes[(R, C)]


if __name__ == '__main__':
    sys.exit(0 if main() else 1)
