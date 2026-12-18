#!/usr/bin/env python3
"""The levels against each other on 5 x 5 (Chrome without a window, the engine without the page): every pair plays
games with each side starting half of the time. A higher level should win clearly against a lower one.

    python3 src/test_levels.py [games per pair, default 10] [thinking time of levels 4 to 6 in ms, default 300] [pairs]

A thinking time of 0 gives every level its own time, as in the page (level 4: 250 ms, 5: 700 ms, 6: 1800 ms).
pairs: for example 6-5,6-4 (the higher level first); default all neighbours and 6-3."""
import os, sys, time
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import check

games = int(sys.argv[1]) if len(sys.argv) > 1 else 10
ms = int(sys.argv[2]) if len(sys.argv) > 2 else 300
pairs = [tuple(int(x) for x in p.split('-')) for p in sys.argv[3].split(',')] if len(sys.argv) > 3 else [(2, 1), (3, 2), (4, 3), (5, 4), (6, 5), (6, 3)]
ch = check.Chrome()
try:
    tgt = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
    s = ch.call('Target.attachToTarget', {'targetId': tgt, 'flatten': True})['sessionId']
    ch.call('Runtime.enable', session=s)

    def js(x):
        r = ch.call('Runtime.evaluate', {'expression': x, 'returnByValue': True}, session=s, timeout=3600)
        if 'exceptionDetails' in r:
            raise RuntimeError(str(r['exceptionDetails'])[:400])
        return r['result'].get('value')
    js(open(os.path.join(H, 'engine.js'), encoding='utf-8').read() + '; window.X = DotsBoxesEngine(); 1')
    for hi, lo in pairs:
        t = time.time()
        r = js('''(() => { let w = 0, d = 0, l = 0, boxes = 0;
          for (let g = 0; g < %d; g++) {
            const lv = g %% 2 ? [%d, %d] : [%d, %d], hiSeat = g %% 2 ? 0 : 1;
            X.set(5, 5, []);
            while (!X.over()) { const r = X.think({ level: lv[X.side()], ms: %d || undefined }); X.play(r.move); }
            const s = X.score(), m = s[hiSeat] - s[1 - hiSeat]; boxes += m;
            if (m > 0) w++; else if (m < 0) l++; else d++;
          }
          return [w, d, l, boxes]; })()''' % (games, hi, lo, lo, hi, ms))
        print('  level %d against %d: %d won, %d drawn, %d lost, %+.1f boxes per game (%.0f s)' % (hi, lo, r[0], r[1], r[2], r[3] / games, time.time() - t), flush=True)
finally:
    ch.close()
