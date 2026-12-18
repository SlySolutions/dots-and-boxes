#!/usr/bin/env python3
"""Sly Dots and Boxes icon: writes icon-touch.png and icon-tab.png next to this script (the build inlines both in the page)
and icon-192.png, icon-512.png and icon-maskable-512.png in ../site/dots-and-boxes/ (named by manifest.webmanifest).

The drawing is made on the 12 x 12 grid of the kit from dots, lines and boxes, so that it stays sharp down to 16 pixels.
Three designs, to choose from (only one is used):
  A  two by two boxes: one taken by orange, one by blue, a few lines drawn
  B  two by two boxes: orange took the top two, below a box with three sides waits
  C  one big box with three sides, the fourth drawn in orange: the move that takes it

    python3 make_icon.py            write the icons of the chosen design
    python3 make_icon.py --sheet    also write ../docs/icon-sheet.png with all three designs"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import icon
from PIL import Image, ImageDraw, ImageFont

CHOSEN = 'A'
BLUE = '#7FA8FF'
COLOURS = {'w': icon.INK, 'a': icon.AMBER, 'o': icon.ORANGE, 'b': BLUE, 'O': '#7A4A1A', 'B': '#2E4570'}


def grid(at, lines, boxes):
    """at: the grid positions of the dots on one axis; lines: (r, c, 'h' or 'v', colour); boxes: (r, c, fill)"""
    g = [['.'] * 12 for _ in range(12)]
    for r, c, fill in boxes:
        for y in range(at[r] + 1, at[r + 1]):
            for x in range(at[c] + 1, at[c + 1]):
                g[y][x] = fill
    for r, c, d, k in lines:
        if d == 'h':
            for x in range(at[c], at[c + 1] + 1):
                g[at[r]][x] = k
        else:
            for y in range(at[r], at[r + 1] + 1):
                g[y][at[c]] = k
    for y in at:
        for x in at:
            g[y][x] = 'w'
    return [''.join(r) for r in g]


DESIGNS = {
    'A': grid([1, 6, 11],
              [(0, 0, 'h', 'o'), (1, 0, 'h', 'o'), (0, 0, 'v', 'o'), (0, 1, 'v', 'o'),
               (1, 1, 'h', 'b'), (2, 1, 'h', 'b'), (1, 1, 'v', 'b'), (1, 2, 'v', 'b'),
               (0, 1, 'h', 'a'), (0, 2, 'v', 'a'), (1, 0, 'v', 'a'), (2, 0, 'h', 'a')],
              [(0, 0, 'O'), (1, 1, 'B')]),
    'B': grid([1, 6, 11],
              [(0, 0, 'h', 'o'), (0, 1, 'h', 'o'), (0, 0, 'v', 'o'), (0, 1, 'v', 'o'), (0, 2, 'v', 'o'), (1, 0, 'h', 'o'), (1, 1, 'h', 'o'),
               (1, 0, 'v', 'a'), (2, 0, 'h', 'a'), (2, 1, 'h', 'a')],
              [(0, 0, 'O'), (0, 1, 'O')]),
    'C': grid([1, 10],
              [(0, 0, 'h', 'a'), (0, 0, 'v', 'a'), (0, 1, 'v', 'a'), (1, 0, 'h', 'o')],
              [(0, 0, 'O')]),
}
GRID = DESIGNS[CHOSEN]


def sheet_all(out):
    """All three designs side by side, each at 180, 64, 32 and 16 pixels on a light and a dark ground."""
    parts = []
    for k in 'ABC':
        tmp = out + '.' + k + '.png'
        icon.sheet(H, DESIGNS[k], COLOURS, tmp)
        parts.append(Image.open(tmp).convert('RGB'))
        os.remove(tmp)
    w, h = parts[0].size
    im = Image.new('RGB', (w * 3 + 40, h + 50), '#F4F5F7')
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(os.path.join(H, 'kit', 'fonts', 'spacemono700.woff2'), 26)
    for i, p in enumerate(parts):
        im.paste(p, (i * (w + 20), 50))
        d.text((i * (w + 20) + 20, 10), k_label(i), font=f, fill='#22282F')
    im.save(out, optimize=True)
    print('written', os.path.relpath(out, os.path.join(H, '..')))


def k_label(i):
    return ['A  orange and blue', 'B  two taken, one waits', 'C  the fourth side'][i]


if __name__ == '__main__':
    icon.write(H, GRID, COLOURS)
    if '--sheet' in sys.argv:
        os.makedirs(os.path.join(H, '..', 'docs'), exist_ok=True)
        sheet_all(os.path.join(H, '..', 'docs', 'icon-sheet.png'))
