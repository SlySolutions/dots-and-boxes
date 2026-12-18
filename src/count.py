#!/usr/bin/env python3
"""Dots and Boxes: an exhaustive count that shares no code with the engine (src/engine.js).

Every position of a small board is a set of drawn lines, so a number below 2 ** lines. Going from the full board back
to the empty one, the value of a position is the best the side to move can still get: boxes it takes from here minus
boxes the other side takes. A line that closes a box gives the box and another move; any other line gives the move to
the other side. Nothing is pruned and nothing is assumed about chains.

    python3 src/count.py 2 2            value of the empty board of 2 x 2 boxes
    python3 src/count.py 3 3 out.bin    also write the whole table (one byte per position, value + 64)

Lines are numbered as in the engine, so the table can be laid next to it: first the horizontal lines, row by row from
the top ((rows + 1) * cols of them), then the vertical ones, row by row (rows * (cols + 1))."""
import sys, time


def solve(R, C, out=None):
    H = (R + 1) * C
    E = H + R * (C + 1)
    box = []                                  # per box: the mask of its four lines
    for r in range(R):
        for c in range(C):
            box.append(1 << (r * C + c) | 1 << ((r + 1) * C + c) | 1 << (H + r * (C + 1) + c) | 1 << (H + r * (C + 1) + c + 1))
    near = [[] for _ in range(E)]             # per line: the masks of the one or two boxes it borders
    for m in box:
        for e in range(E):
            if m >> e & 1:
                near[e].append(m)
    full = (1 << E) - 1
    V = bytearray(1 << E)
    V[full] = 64
    one = [(1 << e, near[e][0], near[e][1] if len(near[e]) > 1 else -1) for e in range(E)]
    for s in range(full - 1, -1, -1):
        best = -99
        for bit, m1, m2 in one:
            if s & bit:
                continue
            n = s | bit
            v = V[n] - 64
            got = (n & m1 == m1) + (m2 >= 0 and n & m2 == m2)
            v = got + v if got else -v
            if v > best:
                best = v
        V[s] = best + 64
    if out:
        with open(out, 'wb') as f:
            f.write(V)
    return V


def fnv(V):
    h = 2166136261
    for b in V:
        h = ((h ^ b) * 16777619) & 0xFFFFFFFF
    return h


if __name__ == '__main__':
    R, C = int(sys.argv[1]), int(sys.argv[2])
    t = time.time()
    V = solve(R, C, sys.argv[3] if len(sys.argv) > 3 else None)
    v = V[0] - 64
    who = 'draw' if v == 0 else ('first player wins by %d' % v if v > 0 else 'second player wins by %d' % -v)
    print('%d x %d boxes, %d lines, %d positions: %s (fnv %08x, %.0f s)' % (R, C, (R + 1) * C + R * (C + 1), len(V), who, fnv(V), time.time() - t))
