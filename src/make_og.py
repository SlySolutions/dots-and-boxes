#!/usr/bin/env python3
"""Sly Dots and Boxes share image (1200 x 630) for link previews: writes ../site/dots-and-boxes/og-image.png.
The text, the name and the address come from the kit (kit/og.py) and game.json; this script draws only the board:
four by four boxes late in a game: orange and blue boxes taken, no safe line left, and a chain of four that waits for
whoever has to open it."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import og

card = og.Card(H)
card.text('DOTS AND BOXES · PRIVATE', 'Dots and Boxes against the computer',
          ['Hints that explain chains and control', 'No account · nothing leaves your browser'])

d, S = card.d, card.S
BLUE, BLUE_SOFT, ORANGE_SOFT, CHAIN = '#7FA8FF', '#203457', '#5A3A17', '#D68BFF'
n, x0, y0, u = 4, 728, 95, 110
H_ = (n + 1) * n
own = {0: 'a', 1: 'a', 4: 'a', 2: 'b', 3: 'b', 7: 'b', 11: 'b'}          # boxes taken: a orange, b blue
chain = [12, 13, 14, 15]                                                    # the bottom row: two sides each, linked
P = lambda r, c: ((x0 + c * u) * S, (y0 + r * u) * S)


def edges(b):
    r, c = divmod(b, n)
    return [r * n + c, (r + 1) * n + c, H_ + r * (n + 1) + c, H_ + r * (n + 1) + c + 1]


drawn = set()
for b in own:
    drawn.update(edges(b))
drawn.update([3 * n + 0, 3 * n + 1, 3 * n + 2, 4 * n + 0, 4 * n + 1, 4 * n + 2, H_ + 3 * (n + 1) + 4])   # no safe line is left
d.rounded_rectangle([(x0 - 44) * S, (y0 - 44) * S, (x0 + n * u + 44) * S, (y0 + n * u + 44) * S], radius=18 * S, fill='#1C2026', outline='#30363E', width=2 * S)
for b, who in own.items():
    r, c = divmod(b, n)
    a, z = P(r, c), P(r + 1, c + 1)
    d.rounded_rectangle([a[0] + 8 * S, a[1] + 8 * S, z[0] - 8 * S, z[1] - 8 * S], radius=8 * S, fill=ORANGE_SOFT if who == 'a' else BLUE_SOFT)
# the chain that is left, as a dashed line through the middle of its boxes
cen = lambda b: ((x0 + (b % n) * u + u / 2) * S, (y0 + (b // n) * u + u / 2) * S)
pts = [cen(b) for b in chain]
for p, q in zip(pts, pts[1:]):
    steps = 7
    for i in range(steps):
        if i % 2 == 0:
            a = (p[0] + (q[0] - p[0]) * i / steps, p[1] + (q[1] - p[1]) * i / steps)
            z = (p[0] + (q[0] - p[0]) * (i + 1) / steps, p[1] + (q[1] - p[1]) * (i + 1) / steps)
            d.line([a, z], fill=CHAIN, width=6 * S)
f = og.font('spacemono700.woff2', 30 * S)
c = cen(13)
d.text(((c[0] + cen(14)[0]) / 2, c[1] - 28 * S), '4', font=f, fill=CHAIN, anchor='mm')


def seg(e):
    if e < H_:
        r, c = divmod(e, n)
        return P(r, c), P(r, c + 1)
    r, c = divmod(e - H_, n + 1)
    return P(r, c), P(r + 1, c)


who_of = {}
for b, who in own.items():
    for e in edges(b):
        who_of.setdefault(e, who)
for e in range((n + 1) * n + n * (n + 1)):
    a, z = seg(e)
    if e in drawn:
        col = og.ORANGE if who_of.get(e) == 'a' else BLUE if who_of.get(e) == 'b' else og.INK
        d.line([a, z], fill=col, width=10 * S)
        for p in (a, z):
            d.ellipse([p[0] - 5 * S, p[1] - 5 * S, p[0] + 5 * S, p[1] + 5 * S], fill=col)
for r in range(n + 1):
    for c_ in range(n + 1):
        p = P(r, c_)
        d.ellipse([p[0] - 10 * S, p[1] - 10 * S, p[0] + 10 * S, p[1] + 10 * S], fill=og.INK)
card.save()
