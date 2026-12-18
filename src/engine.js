/* Dots and Boxes engine. A Sly Solutions project (https://slysolutions.nl). Own work, no dependencies.
   One function that uses nothing outside itself, so it can also run in a Worker.

   The board has R rows and C columns of boxes. Lines are numbered: first the horizontal ones, row by row from the
   top ((R + 1) * C of them), then the vertical ones, row by row (R * (C + 1)). A player who draws the fourth side of
   a box gets the box and moves again. Player 0 starts.

   The value of a position is what the side to move can still win from here: its boxes minus the other side's, in
   units of SC (8) per box. It depends only on the lines, not on who is to move or on the score so far.

   What the search knows about chains (all of it checked against a full count of every position of small boards,
   src/count.py and src/test_engine.py):
   - a box with three sides whose open side leads to the edge, or to a box that will not become takeable by it, is
     simply taken: that never costs anything;
   - at the tail of an opened chain (a takeable box next to a box with two sides) there are two choices: take, or leave
     the last two boxes by drawing the far side of the second one, which keeps the move away (control);
   - while a box can be taken, no other move needs to be looked at;
   - a chain needs to be opened in one way only: a chain of two in the middle (so it cannot be declined), a longer
     chain or a loop anywhere. */
function DotsBoxesEngine() {
'use strict';
const SC = 8, INF = 30000;
let R = 0, C = 0, H = 0, E = 0, NB = 0;
let drawn, cnt, owner, eb, be, zh, zl, mark;
let side = 0, score = [0, 0], freeN = 0, hh = 0, hl = 0, hist = [];
/* transposition table */
const TB = 18, TN = 1 << TB, TM = TN - 1;
const tH = new Int32Array(TN), tL = new Int32Array(TN), tV = new Int16Array(TN), tD = new Int8Array(TN), tF = new Int8Array(TN), tM = new Int16Array(TN);
let nodes = 0, evals = 0, stop = false, deadline = 0, rolls = 2, seed = 1;

function init(r, c) {
  R = r; C = c; H = (R + 1) * C; E = H + R * (C + 1); NB = R * C;
  drawn = new Uint8Array(E); cnt = new Uint8Array(NB); owner = new Int8Array(NB); mark = new Int32Array(NB);
  eb = new Int16Array(2 * E).fill(-1); be = new Int16Array(4 * NB); zh = new Int32Array(E); zl = new Int32Array(E);
  let s = 88172645;
  const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return s | 0; };
  for (let e = 0; e < E; e++) { zh[e] = rnd(); zl[e] = rnd(); }
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const b = y * C + x, es = [y * C + x, (y + 1) * C + x, H + y * (C + 1) + x, H + y * (C + 1) + x + 1];
    for (let i = 0; i < 4; i++) { be[4 * b + i] = es[i]; if (eb[2 * es[i]] < 0) eb[2 * es[i]] = b; else eb[2 * es[i] + 1] = b; }
  }
  tH.fill(0); tL.fill(0); tD.fill(-1);
}
function reset() { drawn.fill(0); cnt.fill(0); owner.fill(-1); side = 0; score = [0, 0]; freeN = E; hh = 0; hl = 0; hist = []; }
/* set(rows, cols, moves): the position after these lines, drawn in this order from the empty board */
function set(r, c, moves) {
  if (r !== R || c !== C) init(r, c);
  reset();
  for (const m of moves || []) if (play(m) < 0) break;
}
function play(e) {
  if (!(e >= 0 && e < E) || drawn[e]) return -1;
  let got = 0;
  drawn[e] = 1; freeN--; hh ^= zh[e]; hl ^= zl[e];
  for (let i = 0; i < 2; i++) { const b = eb[2 * e + i]; if (b >= 0 && ++cnt[b] === 4) { owner[b] = side; got++; } }
  hist.push(e);
  if (got) score[side] += got; else side ^= 1;
  return got;
}
/* for the search: draw and take back without keeping score */
function mk(e) {
  drawn[e] = 1; freeN--; hh ^= zh[e]; hl ^= zl[e];
  let g = 0, b = eb[2 * e]; if (++cnt[b] === 4) g++;
  b = eb[2 * e + 1]; if (b >= 0 && ++cnt[b] === 4) g++;
  return g;
}
function um(e) {
  drawn[e] = 0; freeN++; hh ^= zh[e]; hl ^= zl[e];
  cnt[eb[2 * e]]--; const b = eb[2 * e + 1]; if (b >= 0) cnt[b]--;
}
function openEdge(b, not) { for (let i = 0; i < 4; i++) { const e = be[4 * b + i]; if (!drawn[e] && e !== not) return e; } return -1; }
function other(e, b) { return eb[2 * e] === b ? eb[2 * e + 1] : eb[2 * e]; }
function isSafe(e) { const a = eb[2 * e], b = eb[2 * e + 1]; return !drawn[e] && cnt[a] < 2 && (b < 0 || cnt[b] < 2); }

/* ---------- Chains: boxes with two sides, linked through their open sides ---------- */
let stamp = 0;
/* All chains of the position, for the search: [{ len, loop, rep }], rep being the one line that opens it */
function chainList() {
  const out = []; stamp++;
  for (let b0 = 0; b0 < NB; b0++) {
    if (cnt[b0] !== 2 || mark[b0] === stamp) continue;
    mark[b0] = stamp;
    let len = 1, loop = false, endEdge = -1, mid = -1;
    for (let dir = 0; dir < 2 && !loop; dir++) {
      let b = b0, from = dir === 0 ? -1 : openEdge(b0, -1);
      let e = dir === 0 ? openEdge(b0, -1) : openEdge(b0, from);
      for (;;) {
        const o = other(e, b);
        if (o < 0 || cnt[o] !== 2) { endEdge = e; break; }
        if (o === b0) { loop = true; break; }
        mark[o] = stamp; len++; mid = e; b = o; e = openEdge(o, e);
      }
    }
    out.push({ len, loop, rep: len === 2 && !loop ? mid : loop ? openEdge(b0, -1) : endEdge });
  }
  return out;
}
/* For the page: every group of boxes that will fall together, as { boxes, loop, open, branch } (open: one can be
   taken now; branch: not a plain chain or loop but a group that forks, and falls apart later) */
function chains() {
  const out = [], seen = new Uint8Array(NB);
  for (let b0 = 0; b0 < NB; b0++) {
    if (seen[b0] || cnt[b0] < 2 || cnt[b0] > 3) continue;
    const boxes = [], st = [b0]; let links = 0, open = false, branch = false; seen[b0] = 1;
    while (st.length) {
      const b = st.pop(); boxes.push(b); if (cnt[b] === 3) open = true;
      let deg = 0;
      for (let i = 0; i < 4; i++) {
        const e = be[4 * b + i]; if (drawn[e]) continue;
        const o = other(e, b); if (o < 0 || cnt[o] < 2 || cnt[o] > 3) continue;
        links++; deg++; if (!seen[o]) { seen[o] = 1; st.push(o); }
      }
      if (deg > 2) branch = true;
    }
    const loop = !branch && links / 2 === boxes.length && boxes.length >= 4;
    out.push({ boxes, loop, open, branch: branch || (!loop && links / 2 >= boxes.length) });
  }
  return out;
}

/* ---------- Judging a position that is not played out: play the remaining safe lines in a random order, then
   estimate the fight over the chains that are left ---------- */
function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; }
/* No safe line left and nothing to take: the side to move has to open something. Smallest first; the other side
   takes all, or keeps control by leaving two (four in a loop) when that pays. */
function loony() {
  const ch = chainList(); if (!ch.length) return 0;
  const cost = x => x.loop ? x.len + 4 : x.len < 3 ? x.len - 4 : x.len;
  ch.sort((a, b) => cost(a) - cost(b));
  let v = 0;                                           // value for the side that has to open, from the end backwards
  for (let i = ch.length - 1; i >= 0; i--) {
    const x = ch[i]; let t = x.len + v;                // the taker takes all and has to open next
    if (x.loop) { if (x.len - 8 - v > t) t = x.len - 8 - v; }
    else if (x.len >= 3) { if (x.len - 4 - v > t) t = x.len - 4 - v; }
    v = -t;
  }
  return v * SC;
}
const rbuf = new Int16Array(256);
function rollout() {
  let n = 0, sign = 1, k = 0;
  for (let e = 0; e < E; e++) if (isSafe(e)) rbuf[n++] = e;
  for (let i = n - 1; i > 0; i--) { const j = rnd() % (i + 1), x = rbuf[i]; rbuf[i] = rbuf[j]; rbuf[j] = x; }
  for (let i = 0; i < n; i++) { const e = rbuf[i]; if (isSafe(e)) { mk(e); sign = -sign; rbuf[k++] = e; } }
  const v = sign * loony();
  while (k) um(rbuf[--k]);
  return v;
}
function evaluate() {
  seed = (hh ^ (hl * 31)) | 1;
  let s = 0; for (let i = 0; i < rolls; i++) s += rollout();
  return Math.round(s / rolls);
}

/* ---------- Search ---------- */
/* The moves worth looking at here, in a good order. Each is { e, k }: k 0 take, 1 leave two (decline), 2 safe,
   3 open a chain (n: its length, loop). */
function moves() {
  const out = [];
  let tails = false;
  for (let b = 0; b < NB; b++) if (cnt[b] === 3) {
    const e = openEdge(b, -1), o = other(e, b);
    if (o < 0 || cnt[o] !== 2) return [{ e, k: 0 }];
    tails = true;
  }
  if (tails) {
    for (let b = 0; b < NB; b++) if (cnt[b] === 3) {
      const e = openEdge(b, -1), o = other(e, b), f = openEdge(o, e), x = other(f, o);
      out.push({ e, k: 0 });
      let ok = x < 0 || cnt[x] <= 1;
      if (!ok && cnt[x] === 2) { const g = openEdge(x, f), y = other(g, x); ok = y >= 0 && cnt[y] === 3; }
      if (ok && !out.some(m => m.e === f)) out.push({ e: f, k: 1 });
    }
    return out;
  }
  for (let e = 0; e < E; e++) if (isSafe(e)) out.push({ e, k: 2 });
  const ch = chainList();
  ch.sort((a, b) => a.len - b.len + (a.loop ? 2 : 0) - (b.loop ? 2 : 0));
  for (const x of ch) out.push({ e: x.rep, k: 3, n: x.len, loop: x.loop });
  return out;
}
function search(alpha, beta, depth) {
  if (freeN === 0) return 0;
  if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true;
  if (stop) return 0;
  /* a box that can be taken for free: take it, no choice */
  let tails = 0;
  for (let b = 0; b < NB; b++) if (cnt[b] === 3) {
    const e = openEdge(b, -1), o = other(e, b);
    if (o < 0 || cnt[o] !== 2) { const g = mk(e) * SC, v = g + search(alpha - g, beta - g, depth); um(e); return v; }
    tails++;
  }
  const ix = (hl ^ (hh >>> 7)) & TM, a0 = alpha;
  let ttm = -1;
  if (tH[ix] === hh && tL[ix] === hl && tD[ix] >= 0) {
    ttm = tM[ix];
    if (tD[ix] >= depth) {
      const v = tV[ix], f = tF[ix];
      if (tD[ix] < 99) evals++;
      if (f === 0) return v;
      if (f === 1 && v >= beta) return v;
      if (f === 2 && v <= alpha) return v;
    }
  }
  const ev0 = evals;
  let ms;
  if (!tails) {
    let safe = false;
    for (let e = 0; e < E; e++) if (isSafe(e)) { safe = true; break; }
    if (safe && depth <= 0) { evals++; return evaluate(); }
  }
  ms = moves();
  if (ttm >= 0) for (let i = 1; i < ms.length; i++) if (ms[i].e === ttm) { const x = ms[i]; ms[i] = ms[0]; ms[0] = x; break; }
  let best = -INF, bm = -1;
  for (let i = 0; i < ms.length; i++) {
    const m = ms[i], g = mk(m.e) * SC;
    const v = g ? g + search(alpha - g, beta - g, depth) : -search(-beta, -alpha, m.k >= 2 ? depth - 1 : depth);
    um(m.e);
    if (stop) return 0;
    if (v > best) { best = v; bm = m.e; if (v > alpha) { alpha = v; if (v >= beta) break; } }
  }
  const d = evals === ev0 ? 99 : depth < 0 ? 0 : depth;
  if (tD[ix] < 99 || d === 99 || tH[ix] !== hh || tL[ix] !== hl) {
    tH[ix] = hh; tL[ix] = hl; tV[ix] = best; tD[ix] = d; tM[ix] = bm; tF[ix] = best <= a0 ? 2 : best >= beta ? 1 : 0;
  }
  return best;
}
/* The value of playing line e here, for the side to move (search of the given depth below it) */
function after(e, alpha, beta, depth) {
  const g = mk(e) * SC;
  const v = g ? g + search(alpha - g, beta - g, depth) : -search(-beta, -alpha, depth);
  um(e);
  return v;
}

/* ---------- What a move does, in words the page can use ---------- */
/* How many boxes the other side can take in a row after line e (0: none), and whether it could keep control */
function gives(e) {
  if (drawn[e]) return null;
  const takes = mk(e), st = [];
  let n = 0, decl = false;
  if (!takes) {
    for (;;) {
      let hit = -1;
      for (let b = 0; b < NB; b++) if (cnt[b] === 3) { hit = openEdge(b, -1); const o = other(hit, b); if (o >= 0 && cnt[o] === 2) decl = true; break; }
      if (hit < 0) break;
      n += mk(hit); st.push(hit);
    }
    while (st.length) um(st.pop());
  }
  um(e);
  return { takes, gives: n, control: decl && n >= 2 };
}
function describe(e) {
  const before = takeable(), safe = isSafe(e), g = gives(e);
  return { e, takes: g.takes, safe, gives: g.gives, control: g.control, leaves: !g.takes && before > 0 };
}
function takeable() { let n = 0; for (let b = 0; b < NB; b++) if (cnt[b] === 3) n++; return n; }
function legal() { const o = []; for (let e = 0; e < E; e++) if (!drawn[e]) o.push(e); return o; }
function safeMoves() { const o = []; for (let e = 0; e < E; e++) if (isSafe(e)) o.push(e); return o; }
function longChains() { return chains().filter(x => !x.loop && !x.branch && x.boxes.length >= 3).length; }

/* ---------- Choosing a move ----------
   level 1  takes a box when it sees one, otherwise any line
   level 2  takes boxes and does not draw a third side while another line is left
   level 3  as 2, and when it has to give something away it gives the least; always takes everything
   level 4  looks a little ahead and counts chains roughly
   level 5  looks further, keeps control at the end of a chain when that pays
   level 6  as deep as the time allows; small boards and endgames are played out exactly
   o.ms: time to think. Returns { move, score (in boxes, for the side to move), exact, depth, nodes, kind }. */
const LV = [null, null, null, null, { depth: 2, ms: 250, rolls: 1 }, { depth: 5, ms: 700, rolls: 2 }, { depth: 60, ms: 1800, rolls: 3 }];
function think(o) {
  const lv = o.level || 6, all = legal();
  if (!all.length) return null;
  const pick = a => a[Math.random() * a.length | 0];
  if (lv <= 3) {
    const d = all.map(describe);
    const take = d.filter(x => x.takes), safe = d.filter(x => x.safe);
    let m;
    if (take.length && (lv > 1 || Math.random() < 0.85)) m = pick(take);
    else if (lv === 1) m = pick(d);
    else if (safe.length) m = pick(safe);
    else if (lv === 2) m = pick(d);
    else { const least = Math.min.apply(null, d.map(x => x.gives)); m = pick(d.filter(x => x.gives === least)); }
    return { move: m.e, score: null, exact: false, depth: 0, nodes: 0, info: m };
  }
  const p = LV[lv], t0 = Date.now();
  rolls = o.rolls || p.rolls; deadline = t0 + (o.ms || p.ms); stop = false; nodes = 0;
  const ms = moves();
  /* variety: equal moves in a random order, but takes first and chains last stay that way */
  for (let i = ms.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; if (ms[i].k === ms[j].k && ms[i].k === 2) { const x = ms[i]; ms[i] = ms[j]; ms[j] = x; } }
  let best = { move: ms[0].e, score: 0, exact: false, depth: 0 };
  const maxD = Math.min(p.depth, o.depth || 99);
  for (let d = 1; d <= maxD; d++) {
    evals = 0;
    let alpha = -INF, bm = -1;
    for (let i = 0; i < ms.length; i++) {
      const m = ms[i], v = after(m.e, alpha, INF, m.k >= 2 ? d - 1 : d);
      if (stop) break;
      if (v > alpha) { alpha = v; bm = m.e; }
    }
    if (stop && bm < 0) break;
    if (bm >= 0 && (!stop || d === 1 || bm !== best.move)) best = { move: bm, score: alpha / SC, exact: !stop && evals === 0, depth: d };
    if (stop || best.exact) break;
    const i = ms.findIndex(m => m.e === bm); if (i > 0) { const x = ms.splice(i, 1)[0]; ms.unshift(x); }
  }
  best.nodes = nodes; best.ms = Date.now() - t0; best.info = describe(best.move);
  return best;
}
/* How good is line e, compared with the best line? For the coach and the analysis. Returns { score, best, bestMove,
   exact } in boxes for the side to move. */
function rate(e, o) {
  o = o || {};
  const b = think({ level: 6, ms: o.ms || 600, rolls: o.rolls });
  if (!b) return null;
  if (b.move === e) return { score: b.score, best: b.score, bestMove: b.move, exact: b.exact, info: b.info };
  deadline = Date.now() + (o.ms || 600); stop = false; evals = 0;
  let v = 0, exact = false;
  for (let d = Math.max(1, b.depth - 1); d <= b.depth; d++) {
    evals = 0;
    const x = after(e, -INF, INF, d);
    if (stop) break;
    v = x; exact = evals === 0;
    if (exact) break;
  }
  return { score: Math.min(v / SC, b.score), best: b.score, bestMove: b.move, exact: exact && b.exact, info: b.info };
}
/* The exact value of the position on the board in boxes, or null when the time ran out. For tests and small boards. */
function solve(ms) {
  deadline = Date.now() + (ms || 60000); stop = false; evals = 0; nodes = 0;
  const v = search(-INF, INF, 99);
  return stop ? null : v / SC;
}

return {
  set, play, legal, safeMoves, moves, describe, chains, longChains, think, rate, solve, takeable,
  drawn: e => drawn[e], sides: b => cnt[b], owner: b => owner[b], side: () => side, score: () => score.slice(),
  left: () => freeN, over: () => freeN === 0, size: () => ({ R, C, H, E, NB }), boxEdges: b => [be[4 * b], be[4 * b + 1], be[4 * b + 2], be[4 * b + 3]],
  edgeBoxes: e => [eb[2 * e], eb[2 * e + 1]], history: () => hist.slice(), nodes: () => nodes,
};
}
