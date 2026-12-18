#!/usr/bin/env python3
"""Random games through the page itself (Chrome without a window, the built page served on this computer).

For every game: a board size, two players on one screen, and random lines drawn through the page's own play function
until the board is full. Along the way and at the end it checks that
  - the score on the page is the score of the engine and every box has an owner at the end,
  - a box closed gives another move to the same player, a line without a box passes the turn,
  - the share link of the position, opened again, gives exactly the same lines (and refuses damaged links),
  - taking back to the start and forward to the end returns the same position,
  - the game in storage is the game on the board.

    python3 src/test_games.py [number of games, default 60]"""
import functools, http.server, os, sys, threading, time
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import check, slykit

games = int(sys.argv[1]) if len(sys.argv) > 1 else 60
c = slykit.config(H)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(check.Quiet, directory=os.path.dirname(c['site_dir'])))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ch = check.Chrome()
ok = True
try:
    t = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
    s = ch.call('Target.attachToTarget', {'targetId': t, 'flatten': True})['sessionId']
    for d in ('Page', 'Runtime'):
        ch.call(d + '.enable', session=s)
    ch.call('Page.navigate', {'url': 'http://127.0.0.1:%d/%s/' % (srv.server_address[1], c['slug'])}, session=s)
    ch.wait('Page.loadEventFired')
    ch.pump(0.5)
    t0 = time.time()
    r = ch.call('Runtime.evaluate', {'awaitPromise': True, 'returnByValue': True, 'expression': '''(async () => {
      const D = SlyDotsAndBoxesDebug, $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
      const bad = [], sizes = [3, 4, 5, 7]; let lines = 0;
      document.querySelector('#oCoach').checked = false; document.querySelector('#oCoach').dispatchEvent(new Event('change'));
      for (let g = 0; g < %d; g++) {
        const n = sizes[g %% 4];
        D.newGame({ n, opp: 'human', level: 4 });
        const NB = n * n, E = D.E;
        while (!E.over()) {
          const legal = E.legal(), m = legal[Math.random() * legal.length | 0], side = E.side(), before = E.score();
          D.play(m, 'human'); lines++;
          const after = E.score(), got = after[side] - before[side];
          if (got > 0 && E.side() !== side && !E.over()) bad.push(g + ': a box was closed but the turn passed');
          if (got === 0 && E.side() === side) bad.push(g + ': no box but the same player again');
          if (Math.random() < 0.08) {
            const url = D.shareUrl(), want = D.hist.items.slice(1).map(x => x.m).join(',');
            location.hash = url.split('#')[1]; await sleep(0);
            for (let i = 0; i < 40 && location.hash; i++) await sleep(10);
            const got2 = D.hist.items.slice(1).map(x => x.m).join(',');
            if (got2 !== want || D.G.n !== n) bad.push(g + ': the share link gave another game');
          }
        }
        const sc = E.score(), shown = [...document.querySelectorAll('.bar .pts')].map(x => +x.textContent).sort().join();
        if (sc[0] + sc[1] !== NB) bad.push(g + ': boxes ' + sc);
        if (shown !== sc.slice().sort().join()) bad.push(g + ': the page shows ' + shown + ' and the engine ' + sc);
        for (let b = 0; b < NB; b++) if (E.owner(b) < 0) { bad.push(g + ': box without owner'); break; }
        if (!$('#status').classList.contains('end')) bad.push(g + ': the end is not on the page');
        const all = D.hist.last(), key = E.history().join(',');
        $('#bUndo').click(); while (D.hist.cur > 0) $('#bUndo').click();
        while (D.hist.cur < all) $('#bRedo').click();
        if (E.history().join(',') !== key) bad.push(g + ': back and forward changed the game');
        const stored = JSON.parse(localStorage.getItem('slydotsandboxes_v1')).G;
        if (!stored || stored.moves.join(',') !== key) bad.push(g + ': storage differs');
      }
      /* damaged links are refused or read as a playable game, never an error */
      const junk = ['#n=9&m=00', '#n=5&m=zz', '#n=5&m=0', '#n=3&m=0000', '#n=5&o=x', '#n=4&m=' + 'zz'.repeat(300), '#x=1', '#n=5&m=00&o=c9q'];
      for (const j of junk) { location.hash = j; await sleep(30); if (D.E.legal().length + D.hist.last() !== D.E.size().E) bad.push('junk link ' + j); }
      return { bad: bad.slice(0, 10), nbad: bad.length, lines };
    })()''' % games}, session=s, timeout=1800)
    if 'exceptionDetails' in r:
        print('  FAIL', str(r['exceptionDetails'])[:600])
        ok = False
    else:
        v = r['result']['value']
        ok = v['nbad'] == 0
        print('  %s %d random games through the page (3, 4, 5 and 7 boxes square), %d lines, share links and storage checked (%.0f s)%s' % (
            'ok  ' if ok else 'FAIL', games, v['lines'], time.time() - t0, '' if ok else ': ' + '; '.join(v['bad'])))
finally:
    ch.close()
    srv.shutdown()
print('all good' if ok else 'NOT good')
sys.exit(0 if ok else 1)
