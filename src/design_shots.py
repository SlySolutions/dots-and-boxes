#!/usr/bin/env python3
"""Pictures for the design proposal: the page at 375 pixels wide in light, dark and nerd, with a game half way (5 x 5,
chains on the board, a hint open), and one wide picture. Puts them together in ../docs/design.png.
Uses the Chrome driver of the kit; the page is served on this computer only while the pictures are made."""
import base64, functools, http.server, io, os, sys, threading
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import check, slykit
from PIL import Image, ImageDraw

c = slykit.config(H)
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(check.Quiet, directory=os.path.dirname(c['site_dir'])))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/%s/' % (server.server_address[1], c['slug'])
ch = check.Chrome()
shots = {}
try:
    tgt = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
    s = ch.call('Target.attachToTarget', {'targetId': tgt, 'flatten': True})['sessionId']
    for d in ('Page', 'Runtime'):
        ch.call(d + '.enable', session=s)

    def js(x, timeout=60):
        r = ch.call('Runtime.evaluate', {'expression': x, 'awaitPromise': True, 'returnByValue': True}, session=s, timeout=timeout)
        if 'exceptionDetails' in r:
            raise RuntimeError(str(r['exceptionDetails'])[:400])
        return r['result'].get('value')

    def size(w, h, mob):
        ch.call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 2 if mob else 1, 'mobile': mob}, session=s)

    def shot(w, h):
        y = js('scrollY')
        data = ch.call('Page.captureScreenshot', {'format': 'png', 'clip': {'x': 0, 'y': y, 'width': w, 'height': h, 'scale': 1}}, session=s)['data']
        return Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')

    size(375, 812, True)
    ch.call('Page.navigate', {'url': url}, session=s)
    ch.wait('Page.loadEventFired')
    ch.pump(0.8)
    # a game half way: two thrifty computers play until no safe line is left, you to move
    js("""(async () => {
      const D = SlyDotsAndBoxesDebug, X = DotsBoxesEngine(); let ms = [];
      for (let tries = 0; tries < 60; tries++) {
        ms = []; X.set(5, 5, []);
        while (!X.over() && (X.safeMoves().length > 0 || X.takeable())) { const r = X.think({ level: 3 }); X.play(r.move); ms.push(r.move); }
        for (let k = 0; k < 14 && !X.over(); k++) { const r = X.think({ level: 3 }); X.play(r.move); ms.push(r.move); }
        while (!X.over() && (X.takeable() || X.side() !== 0)) { const r = X.think({ level: 3 }); X.play(r.move); ms.push(r.move); }
        const sc = X.score(); if (!X.over() && sc[0] + sc[1] >= 5 && sc[0] + sc[1] <= 12 && X.chains().length >= 3) break;
      }
      localStorage.setItem('bb_theme', '"light"');
      D.S.chains = true; D.S.level = 5; document.querySelector('[data-lang-set="nl"]').click();
      D.newGame({ n: 5, opp: 'cpu', level: 5, human: 0, moves: ms });
      return ms.length; })()""")
    print('position:', js("(() => { const E = SlyDotsAndBoxesDebug.E, b = []; for (let i = 0; i < 25; i++) b.push(E.owner(i) >= 0 ? 'x' : E.sides(i)); return b.join('') + ' takeable ' + E.takeable() + ' safe ' + E.safeMoves().length + ' score ' + E.score(); })()"))
    for th in ('light', 'dark', 'nerd'):
        js("document.querySelector('[data-theme-set=\"%s\"]').click(); document.querySelector('#oChains').checked = true; 1" % th)
        js("(async () => { const r = document.querySelector('#rngHint'); r.value = 2; r.dispatchEvent(new Event('input')); document.querySelector('#bHint2').click(); for (let i = 0; i < 80 && !SlyDotsAndBoxesDebug.hints.data; i++) await new Promise(z => setTimeout(z, 50)); return 1; })()")
        js("window.scrollTo(0, 0); 1")
        ch.pump(0.4)
        shots[th] = shot(375, 812)
        js("document.querySelector('#cardHint').scrollIntoView({block:'start'}); window.scrollBy(0, -70); 1")
        ch.pump(0.3)
        shots[th + '2'] = shot(375, 812)
        js("window.scrollTo(0, 0); 1")
    size(1280, 800, False)
    js("document.querySelector('[data-theme-set=\"dark\"]').click(); 1")
    ch.pump(0.5)
    shots['wide'] = shot(1280, 800)
finally:
    ch.close()
    server.shutdown()

W = 750
out = Image.new('RGB', (W * 6 + 7 * 30, 1624 + 60 + 800 + 60), '#F4F5F7')
d = ImageDraw.Draw(out)
x = 30
for k in ('light', 'light2', 'dark', 'dark2', 'nerd', 'nerd2'):
    out.paste(shots[k], (x, 30))
    x += W + 30
wide = shots['wide']
out.paste(wide, ((out.width - wide.width) // 2, 1624 + 90))
out.save(os.path.join(H, '..', 'docs', 'design.png'), optimize=True)
small = out.resize((out.width // 2, out.height // 2), Image.LANCZOS)
small.save(os.path.join(H, '..', 'docs', 'design-small.png'), optimize=True)
for k in ('light', 'dark', 'nerd'):
    shots[k].save(os.path.join(H, '..', 'docs', 'phone-%s.png' % k), optimize=True)
print('written docs/design.png', out.size)
