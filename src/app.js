/* Sly Dots and Boxes user interface: Dots and Boxes against the computer. A Sly Solutions project (https://slysolutions.nl).
   No network requests, ever. This file holds what belongs to this game: its texts, the board, how a game runs, the
   hints, the coach and the review. Language, storage, theme, share link, sound, Worker, hints and take-back come
   from the kit (SlyKit). */
(function () {
'use strict';
const K = SlyKit, $ = K.$, $$ = K.$$;
const E = DotsBoxesEngine();

/* ---------- Texts ---------- */
const T = {
nl: {
  title: 'Sly Dots and Boxes: kamertje verhuren tegen de computer, zonder dat er iets je browser verlaat',
  eyebrow: 'Kamertje verhuren · privé · in je browser', h1: 'Kamertje verhuren tegen de computer',
  intro: 'Om de beurt trek je een lijntje tussen twee puntjes. Wie een hokje dichtmaakt, krijgt het en moet nog een keer. Zes niveaus van gretig tot meester, hints die uitleggen waarom, een coach die waarschuwt voor je een ketting weggeeft, en na afloop de kettingen in beeld. Alles rekent in je eigen browser: geen account, geen cookies, niets wordt verstuurd.',
  boardLbl: 'Bord met puntjes', undo: 'Terug', redo: 'Vooruit', hintBtn: 'Hint', again: 'Opnieuw',
  newTitle: 'Nieuw spel', size: 'Bord', opp: 'Tegen', oppCpu: 'Computer', oppHuman: '2 spelers', oppSelf: 'Kijken',
  sizeDesc: { 3: 'Negen hokjes: om te leren. Hier speelt Meester foutloos.', 4: 'Zestien hokjes: de eerste echte kettingen.', 5: 'Vijfentwintig hokjes: het standaardbord.', 7: 'Negenenveertig hokjes: lange partijen, veel kettingen.' },
  first: 'Wie begint', firstMe: 'Jij', firstCpu: 'Computer',
  lv: [null, 'Gretig', 'Voorzichtig', 'Zuinig', 'Ketting', 'Controle', 'Meester'],
  lvDesc: [null, 'Pakt meestal een hokje als het kan en trekt verder zomaar een lijn. Goed om het spel te leren.',
    'Pakt elk hokje en tekent geen derde zijde zolang het anders kan. Daarna geeft hij zomaar iets weg.',
    'Als hij iets moet weggeven, geeft hij zo weinig mogelijk. Kent de kettingen nog niet.',
    'Rekent een paar zetten vooruit en kent de waarde van kettingen.',
    'Kijkt verder vooruit en laat aan het eind van een ketting twee hokjes liggen om de controle te houden.',
    'Rekent zo diep als de tijd toelaat en speelt het einde foutloos. Op 3 × 3 speelt hij perfect.'],
  newGame: 'Start nieuw spel', newSure: 'Zeker? Dit spel stopt',
  hintTitle: 'Hint', hintHow: 'Hoeveel wil je weten?', hd1: 'De stand', hd2: 'Het plan', hd3: 'De lijn',
  hintGo: 'Geef hint', hintHide: 'Verberg', hintBusy: 'Even rekenen', hintNone: 'Geen hint mogelijk in deze stand.', hintUsed: '{n} gebruikt',
  hintIdle: 'Schuif naar rechts voor meer. De hint blijft staan tot je een lijn trekt.',
  hWin: 'Met goed spel win je hier met {n}.', hLose: 'Met goed spel verlies je hier met {n}.', hDraw: 'Met goed spel wordt dit gelijk.',
  hAbout: 'ongeveer', hExact: 'precies uitgerekend',
  hTake: 'Er liggen hokjes voor het oprapen.', hSafe: 'Er zijn nog {n} veilige lijnen (lijnen die geen derde zijde maken).',
  hRule: 'Lange-kettingregel: jij wilt een {p} aantal lange kettingen (drie hokjes of meer). Nu zijn het er {k}.', even: 'even', odd: 'oneven',
  hNoSafe: 'Er is geen veilige lijn meer: wie aan zet is, moet iets weggeven.',
  pTake: 'Pak het hokje: dat kost niets.', pDecline: 'Pak niet alles: laat de laatste twee hokjes liggen. Dan moet de ander straks de volgende ketting openen, en houd jij de controle.',
  pTakeAll: 'Pak alles: de controle houden levert hier niets op.',
  pSafe: 'Trek een veilige lijn, een die geen derde zijde aan een hokje geeft.',
  pGive: 'Je moet iets weggeven. Geef de kleinste groep: {w}.', pFight: 'Speel zo dat het aantal lange kettingen jou uitkomt.',
  hLine: 'Deze lijn: {l}.',
  w1: 'één hokje', w2: 'twee hokjes', wN: 'een ketting van {n}', wL: 'een lus van {n}', wG: 'een groep van {n}',
  coachBusy: 'Coach kijkt mee', coachGo: 'Toch spelen', coachBack: 'Terugnemen',
  cGive: 'Deze lijn geeft {w} weg.', cOpen: 'Deze lijn opent {w}.', cLeave: 'Je laat hokjes liggen die je kon pakken.',
  cTakeAll: 'Je pakt alles, maar dan moet jij de volgende ketting openen. Laat de laatste twee liggen.',
  cDecline: 'Je laat er twee liggen, maar hier kun je beter alles pakken.', cParity: 'Met deze lijn raak je de strijd om de kettingen kwijt.',
  cCost: 'Dat kost je {x}.', cAbout: 'ongeveer {x}', cBetter: 'De lijn die oplicht is beter.',
  boxes1: '1 hokje', boxesN: '{n} hokjes',
  anTitle: 'Analyse', anBtn: 'Analyseer partij', anBusy: 'Analyse: zet {a} van {b}', anTag: '{n} zetten bekeken',
  anSum: 'Goed gespeeld: {f}% van de zetten met een echte keuze. {b} blunder(s), samen {x} hokjes verloren.', anNone: 'Geen fouten gevonden.',
  anTurn: 'Bij zet {k} waren de veilige lijnen op. Er lagen {c}. {who} moest openen.', anChains: '{l} lange ketting(en), {o} lus(sen) en {s} korte', anGroups: ', plus {g} vertakte groep(en) die nog uiteenvallen',
  anLoss: '-{x}', anBest: 'beter: {l}', anYou: 'jij', anCpu: 'de computer', anP: 'speler {n}',
  rulesTitle: 'Spelregels',
  rules: ['Om de beurt trek je één lijntje tussen twee puntjes die naast of onder elkaar liggen.', 'Maak je met jouw lijntje een hokje dicht (de vierde zijde), dan is het hokje van jou en moet je nog een keer.', 'Een lijntje kan twee hokjes tegelijk dichtmaken: dan krijg je ze allebei.', 'Als alle lijntjes getrokken zijn, wint wie de meeste hokjes heeft.'],
  tipsTitle: 'Zo word je beter',
  tips: ['Teken geen derde zijde aan een hokje: dan pakt de ander het.', 'Aan het eind blijven er kettingen over: rijen hokjes met elk twee zijden. Wie er een opent, geeft hem weg.', 'Pak een geopende ketting niet helemaal: laat de laatste twee liggen met één lijn (een dubbelslag). De ander krijgt twee hokjes, maar moet daarna de volgende ketting openen.', 'De lange-kettingregel: de beginner wil dat puntjes plus lange kettingen samen even is, de ander oneven. Op 5 × 5 (36 puntjes) wil de beginner dus een even aantal lange kettingen.'],
  shareTitle: 'Delen', copyLink: 'Kopieer link naar deze stand', linkCopied: 'Link gekopieerd. Open hem waar je maar wilt.',
  linkNote: 'De link bevat het hele spel (bord, lijnen, niveau). Open hem op elk apparaat om verder te spelen. Er wordt niets opgeslagen op een server.',
  shareRes: 'Deel uitslag', resCopied: 'Uitslag en link gekopieerd',
  shWon: 'Gewonnen van {l} in Sly Dots and Boxes, {s}.', shLost: 'Verloren van {l} in Sly Dots and Boxes, {s}.', shDraw: 'Gelijk tegen {l} in Sly Dots and Boxes, {s}.', sh2p: 'Een potje Sly Dots and Boxes: {r}.',
  shSee: 'Bekijk het spel:', shBy: 'Een Sly Solutions-project',
  statTitle: 'Jouw score', statW: 'gewonnen', statD: 'gelijk', statL: 'verloren', statReset: 'Wis score',
  optTitle: 'Opties', oCoach: 'Blundercoach (waarschuwt voor je iets weggeeft)', oCoachN: 'Poka-yoke (blundercoach: de fout tegenhouden voor hij gemaakt is)', oChains: 'Kettingen op het bord tonen', oSound: 'Geluid',
  keys: 'Toetsen: <kbd>←</kbd> terug · <kbd>→</kbd> vooruit · <kbd>H</kbd> hint. Op het bord: pijltjes kiezen een lijn, <kbd>Enter</kbd> trekt hem.',
  you: 'Jij', cpu: 'Computer', player1: 'Speler 1', player2: 'Speler 2',
  toMoveYou: 'Jij bent aan zet', again1: 'Nog een keer: je pakte een hokje', toMoveP: '{p} is aan zet', thinking: 'De computer denkt', viewing: 'Je kijkt terug: zet {n} van {m}',
  won: 'Je wint {s}', lost: 'De computer wint {s}', drawn: 'Gelijk, {s}', wonP: '{p} wint {s}',
  loaded: 'Spel geladen uit de link', resumed: 'Je vorige spel staat klaar', selfNote: 'Ga terug om te pauzeren, naar het eind om verder te kijken',
},
en: {
  title: 'Sly Dots and Boxes: Dots and Boxes against the computer, and nothing leaves your browser',
  eyebrow: 'Dots and Boxes · private · in your browser', h1: 'Dots and Boxes against the computer',
  intro: 'Take turns drawing a line between two dots. Close a box and it is yours, and you move again. Six levels from greedy to master, hints that explain why, a coach that warns you before you give a chain away, and after the game the chains in view. Everything is worked out in your own browser: no account, no cookies, nothing is sent.',
  boardLbl: 'Board of dots', undo: 'Back', redo: 'Forward', hintBtn: 'Hint', again: 'Again',
  newTitle: 'New game', size: 'Board', opp: 'Against', oppCpu: 'Computer', oppHuman: '2 players', oppSelf: 'Watch',
  sizeDesc: { 3: 'Nine boxes: to learn. Master plays this one without a mistake.', 4: 'Sixteen boxes: the first real chains.', 5: 'Twenty-five boxes: the standard board.', 7: 'Forty-nine boxes: long games, many chains.' },
  first: 'Who starts', firstMe: 'You', firstCpu: 'Computer',
  lv: [null, 'Greedy', 'Careful', 'Thrifty', 'Chains', 'Control', 'Master'],
  lvDesc: [null, 'Mostly takes a box when it can, and otherwise draws just any line. Good for learning the game.',
    'Takes every box and draws no third side while there is another choice. After that it gives anything away.',
    'When it has to give something away, it gives the least. Does not know chains yet.',
    'Looks a few moves ahead and knows what chains are worth.',
    'Looks further ahead and leaves two boxes at the end of a chain to keep control.',
    'Thinks as deep as the time allows and plays the end without a mistake. On 3 × 3 it is perfect.'],
  newGame: 'Start new game', newSure: 'Sure? This game ends',
  hintTitle: 'Hint', hintHow: 'How much do you want to know?', hd1: 'The position', hd2: 'The plan', hd3: 'The line',
  hintGo: 'Give hint', hintHide: 'Hide', hintBusy: 'Working it out', hintNone: 'No hint possible in this position.', hintUsed: '{n} used',
  hintIdle: 'Slide to the right for more. The hint stays until you draw a line.',
  hWin: 'With good play you win this by {n}.', hLose: 'With good play you lose this by {n}.', hDraw: 'With good play this is a draw.',
  hAbout: 'about', hExact: 'worked out exactly',
  hTake: 'There are boxes for the taking.', hSafe: 'There are {n} safe lines left (lines that draw no third side).',
  hRule: 'Long chain rule: you want an {p} number of long chains (three boxes or more). Right now there are {k}.', even: 'even', odd: 'odd',
  hNoSafe: 'There is no safe line left: whoever moves has to give something away.',
  pTake: 'Take the box: it costs nothing.', pDecline: 'Do not take everything: leave the last two boxes. Then the other side has to open the next chain, and you keep control.',
  pTakeAll: 'Take everything: keeping control gains nothing here.',
  pSafe: 'Draw a safe line, one that gives no box its third side.',
  pGive: 'You have to give something away. Give the smallest group: {w}.', pFight: 'Play so that the number of long chains suits you.',
  hLine: 'This line: {l}.',
  w1: 'one box', w2: 'two boxes', wN: 'a chain of {n}', wL: 'a loop of {n}', wG: 'a group of {n}',
  coachBusy: 'The coach is checking', coachGo: 'Play it anyway', coachBack: 'Take back',
  cGive: 'This line gives away {w}.', cOpen: 'This line opens {w}.', cLeave: 'You leave boxes you could have taken.',
  cTakeAll: 'You take everything, but then you have to open the next chain. Leave the last two.',
  cDecline: 'You leave two, but here it is better to take everything.', cParity: 'With this line you lose the fight over the chains.',
  cCost: 'That costs you {x}.', cAbout: 'about {x}', cBetter: 'The line that lights up is better.',
  boxes1: '1 box', boxesN: '{n} boxes',
  anTitle: 'Review', anBtn: 'Review game', anBusy: 'Review: move {a} of {b}', anTag: '{n} moves looked at',
  anSum: 'Well played: {f}% of the moves with a real choice. {b} blunder(s), {x} boxes lost in all.', anNone: 'No mistakes found.',
  anTurn: 'At move {k} the safe lines ran out. There were {c}. {who} had to open.', anChains: '{l} long chain(s), {o} loop(s) and {s} short', anGroups: ', and {g} forked group(s) that will still fall apart',
  anLoss: '-{x}', anBest: 'better: {l}', anYou: 'you', anCpu: 'the computer', anP: 'player {n}',
  rulesTitle: 'Rules',
  rules: ['Take turns drawing one line between two dots that are next to each other or one above the other.', 'If your line closes a box (its fourth side), the box is yours and you move again.', 'One line can close two boxes at once: then you get both.', 'When every line is drawn, whoever has the most boxes wins.'],
  tipsTitle: 'Getting better',
  tips: ['Do not draw the third side of a box: the other side will take it.', 'Towards the end chains are left: rows of boxes with two sides each. Whoever opens one gives it away.', 'Do not take an opened chain completely: leave the last two with one line (a double-cross). The other side gets two boxes, but then has to open the next chain.', 'The long chain rule: the first player wants dots plus long chains to be even, the other odd. On 5 × 5 (36 dots) the first player wants an even number of long chains.'],
  shareTitle: 'Share', copyLink: 'Copy link to this position', linkCopied: 'Link copied. Open it anywhere you like.',
  linkNote: 'The link holds the whole game (board, lines, level). Open it on any device to play on. Nothing is stored on a server.',
  shareRes: 'Share result', resCopied: 'Result and link copied',
  shWon: 'Won against {l} in Sly Dots and Boxes, {s}.', shLost: 'Lost against {l} in Sly Dots and Boxes, {s}.', shDraw: 'A draw against {l} in Sly Dots and Boxes, {s}.', sh2p: 'A game of Sly Dots and Boxes: {r}.',
  shSee: 'See the game:', shBy: 'A Sly Solutions project',
  statTitle: 'Your score', statW: 'won', statD: 'drawn', statL: 'lost', statReset: 'Clear score',
  optTitle: 'Options', oCoach: 'Blunder coach (warns before you give something away)', oCoachN: 'Poka-yoke (blunder coach: stop the mistake before it is made)', oChains: 'Show chains on the board', oSound: 'Sound',
  keys: 'Keys: <kbd>←</kbd> back · <kbd>→</kbd> forward · <kbd>H</kbd> hint. On the board: arrows pick a line, <kbd>Enter</kbd> draws it.',
  you: 'You', cpu: 'Computer', player1: 'Player 1', player2: 'Player 2',
  toMoveYou: 'Your move', again1: 'Again: you took a box', toMoveP: '{p} to move', thinking: 'The computer is thinking', viewing: 'Looking back: move {n} of {m}',
  won: 'You win {s}', lost: 'The computer wins {s}', drawn: 'A draw, {s}', wonP: '{p} wins {s}',
  loaded: 'Game loaded from the link', resumed: 'Your previous game is ready', selfNote: 'Go back to pause, to the end to watch on',
},
};
const SIZES = [3, 4, 5, 7];

/* ---------- Settings and the kit parts ---------- */
const st = K.store('slydotsandboxes_v1', { n: 5, opp: 'cpu', level: 4, first: 'me', coach: true, chains: false, sound: false, hd: 1, stats: {} });
const S = st.S;
if (SIZES.indexOf(S.n) < 0) S.n = 5;
if (!(S.level >= 1 && S.level <= 6)) S.level = 4;
if (['cpu', 'human', 'self'].indexOf(S.opp) < 0) S.opp = 'cpu';
if (S.first !== 'cpu') S.first = 'me';
if (!(S.hd >= 1 && S.hd <= 3)) S.hd = 1;
if (!S.stats || Array.isArray(S.stats)) S.stats = {};
const t = K.i18n(T, () => S.lang);
const sfx = K.sound({ on: () => S.sound });
const log = K.log('#term');
const eng = K.worker({
  make: DotsBoxesEngine,
  run: function (E, q, info) {
    if (q.kind === 'an') {
      const out = [];
      for (let i = 0; i < q.at.length; i++) {
        const k = q.at[i]; E.set(q.n, q.n, q.moves.slice(0, k));
        const r = E.rate(q.moves[k], { ms: q.sync ? 120 : q.ms });
        out.push({ k, loss: r ? Math.max(0, r.best - r.score) : 0, best: r ? r.bestMove : -1, exact: !!(r && r.exact) });
        info(i + 1);
      }
      return out;
    }
    E.set(q.n, q.n, q.moves);
    if (q.kind === 'rate') return E.rate(q.move, { ms: q.sync ? 200 : q.ms });
    return E.think({ level: q.level, ms: q.sync ? Math.min(q.ms || 400, 400) : q.ms });
  },
  onFallback: () => log('worker blocked, using main thread'),
});

/* ---------- Game ---------- */
let G = null, hist = null, thinking = false, coaching = false, seq = 0, ready = false, fresh = -1, ghost = -1, cursor = -1, coachLine = -1;
const N = () => G.n;
function moves(n) { return hist.items.slice(1, (n == null ? hist.cur : n) + 1).map(x => x.m); }
function load() { E.set(G.n, G.n, moves()); }
function seatAt(i) { E.set(G.n, G.n, moves(i)); const s = E.side(); load(); return s; }
function isCpu(seat) { return G.opp === 'self' || (G.opp === 'cpu' && seat !== G.human); }
function humanTurn(i) { return !isCpu(seatAt(i)); }
function cpuToMove() { return isCpu(E.side()); }
function live() { return G.opp === 'self' ? hist.atEnd() && !E.over() : !hist.atEnd() || !E.over(); }
function canMove() { return live() && !cpuToMove() && !E.over() && !coaching; }
function col(seat) { return G.colors[seat]; }
function stop() { seq++; eng.cancel(); thinking = false; closeCoach(); coaching = false; }

function newGame(o) {
  o = o || {};
  stop();
  const n = SIZES.indexOf(o.n) >= 0 ? o.n : S.n;
  G = { n, opp: o.opp || S.opp, human: o.human != null ? o.human : S.first === 'me' ? 0 : 1, level: o.level || S.level, counted: !!o.counted, an: null };
  if (G.opp !== 'cpu') G.human = 0;
  G.colors = G.human === 0 ? ['pa', 'pb'] : ['pb', 'pa'];
  hist = K.history({});
  E.set(n, n, []);
  const all = E.size().E;
  for (const m of o.moves || []) { if (!(m >= 0 && m < all) || E.drawn(m)) break; hist.push({ m, by: E.side() }); E.play(m); }
  if (o.cur != null) hist.go(o.cur);
  load(); fresh = -1; ghost = -1; cursor = -1; coachLine = -1;
  hints.reset(o.hints, o.seen);
  buildBoard();
  render(); save(); next();
}
function pack() { return { n: G.n, opp: G.opp, human: G.human, level: G.level, moves: moves(hist.last()), cur: hist.cur, counted: G.counted, hints: hints.used, seen: hints.seen }; }
function save() { if (ready) st.save(pack()); }

function play(m, how) {
  if (!live() || E.drawn(m) || E.over()) return;
  const before = moves(), mover = E.side(), d = how === 'human' ? E.describe(m) : null, ch = how === 'human' ? chainOf(m) : null;
  stop(); hints.clear(); coachLine = -1;
  hist.push({ m, by: mover });
  const got = E.play(m); fresh = m; G.an = null;
  if (E.over()) { finish(); sfx(G.opp === 'cpu' && winner() === G.human ? 'win' : 'end'); }
  else sfx(got ? (isCpu(mover) ? 'cap' : 'good') : 'move');
  log((mover ? 'B ' : 'A ') + lineName(m) + (got ? ' +' + got : '') + ' · ' + E.score().join('-'));
  render(); save();
  if (how === 'human' && S.coach && G.opp === 'cpu' && !E.over()) coach(before, m, d, ch); else next();
}
function winner() { const s = E.score(); return s[0] > s[1] ? 0 : s[1] > s[0] ? 1 : -1; }
function finish() {
  if (G.opp !== 'cpu' || G.counted) return;
  G.counted = true;
  const k = G.n + '.' + G.level, a = Array.isArray(S.stats[k]) ? S.stats[k] : [0, 0, 0], w = winner();
  a[w < 0 ? 1 : w === G.human ? 0 : 2]++; S.stats[k] = a;
}
function next() { if (live() && cpuToMove() && !E.over()) cpuTurn(); }
function cpuTurn() {
  const my = ++seq, t0 = performance.now(), again = hist.cur > 0 && hist.at().by === E.side();
  thinking = true; renderStatus(); paint();
  eng.ask({ n: G.n, moves: moves(), level: G.level, ms: [0, 0, 0, 0, 250, 700, 1800][G.level] }, r => {
    if (my !== seq || !r) return;
    log('lv ' + G.level + ' · ' + lineName(r.move) + (r.score != null ? ' · ' + (r.score > 0 ? '+' : '') + Math.round(r.score * 10) / 10 + (r.exact ? ' exact' : ' d' + r.depth) : '') + ' · ' + r.nodes + ' nodes' + (eng.inPage() ? ' · in page' : ' · worker'));
    /* a short pause, a little shorter for the next box of a run, so every line can be seen */
    setTimeout(() => { if (my !== seq) return; thinking = false; play(r.move, 'cpu'); }, Math.max(0, (again ? 260 : 450) - (performance.now() - t0)));
  });
}
function go(i) {
  stop(); hints.clear(); coachLine = -1;
  if (typeof i === 'function') i(); else hist.go(i);
  load(); fresh = -1; render(); save(); next();
}
const undo = () => go(() => hist.back(G.opp === 'self' ? null : humanTurn)), redo = () => go(() => hist.forward(G.opp === 'self' ? null : humanTurn));

/* ---------- Lines, boxes and chains in words ---------- */
function ends(e) {
  const n = G.n, Hn = (n + 1) * n;
  if (e < Hn) { const r = Math.floor(e / n), c = e % n; return [r, c, r, c + 1]; }
  const k = e - Hn, r = Math.floor(k / (n + 1)), c = k % (n + 1); return [r, c, r + 1, c];
}
function dotName(r, c) { return String.fromCharCode(97 + c) + (r + 1); }
function lineName(e) { const p = ends(e); return dotName(p[0], p[1]) + '-' + dotName(p[2], p[3]); }
/* the group of boxes that line e would open (before it is drawn): { n, loop } or null */
function chainOf(e) {
  const bs = E.edgeBoxes(e).filter(b => b >= 0 && E.sides(b) === 2);
  if (!bs.length) return null;
  const all = E.chains(), c = all.find(x => x.boxes.indexOf(bs[0]) >= 0);
  if (!c) return null;
  let n = c.boxes.length;
  if (bs.length > 1) { const c2 = all.find(x => x.boxes.indexOf(bs[1]) >= 0); if (c2 && c2 !== c) n += c2.boxes.length; }
  return { n, loop: c.loop, branch: c.branch };
}
function what(c, n) { if (c && c.loop) return t('wL', { n: c.n }); if (c && c.branch && c.n >= 3) return t('wG', { n: c.n }); n = c ? c.n : n; return n === 1 ? t('w1') : n === 2 ? t('w2') : t('wN', { n }); }
function boxes(x) { x = Math.round(x * 10) / 10; return x === 1 ? t('boxes1') : t('boxesN', { n: String(x).replace('.', S.lang === 'nl' ? ',' : '.') }); }
function chainCount() {
  const ch = E.chains().filter(c => !c.open);
  return { long: ch.filter(c => !c.loop && !c.branch && c.boxes.length >= 3).length, loops: ch.filter(c => c.loop).length, short: ch.filter(c => !c.loop && !c.branch && c.boxes.length < 3).length, groups: ch.filter(c => c.branch).length };
}
function wantEven(seat) { return ((G.n + 1) * (G.n + 1)) % 2 === 0 ? seat === 0 : seat === 1; }

/* ---------- Coach: after your line, before the reply, compare it with the best line ---------- */
let coachEl = null;
function closeCoach() { if (coachEl) { coachEl.remove(); coachEl = null; } }
function coach(before, m, d, ch) {
  const my = seq; coaching = true; renderStatus();
  const done = () => { closeCoach(); coaching = false; coachLine = -1; paint(); renderStatus(); next(); };
  eng.ask({ kind: 'rate', n: G.n, moves: before, move: m, ms: 700 }, r => {
    if (my !== seq) return;
    if (!r) { done(); return; }
    const loss = r.best - r.score, risky = !d.safe || d.leaves || d.gives > 0;
    log('coach ' + lineName(m) + ' · loss ' + Math.round(loss * 10) / 10 + (r.exact ? ' exact' : ''));
    if (!(r.exact ? loss >= 1 : loss >= 2 && risky) || r.bestMove === m) { done(); return; }
    E.set(G.n, G.n, before);
    const bd = E.describe(r.bestMove), took = E.takeable() > 0; load();
    let why;
    if (d.leaves && !bd.takes && took && d.takes === 0 && !d.safe) why = t('cLeave');
    else if (took && d.takes && !bd.takes) why = t('cTakeAll');
    else if (took && !d.takes && bd.takes) why = t('cDecline');
    else if (d.gives > 0 && ch) why = t(ch.n >= 3 || ch.loop ? 'cOpen' : 'cGive', { w: what(ch) });
    else if (d.gives > 0) why = t('cGive', { w: what(null, d.gives) });
    else why = t('cParity');
    coachLine = r.bestMove; paint();
    coachEl = document.createElement('div'); coachEl.className = 'coach';
    coachEl.innerHTML = '<p>' + why + ' ' + t('cCost', { x: r.exact ? boxes(loss) : t('cAbout', { x: boxes(loss) }) }) + ' ' + t('cBetter') + '</p><div class="row"><button type="button" class="btn primary">' + t('coachBack') + '</button><button type="button" class="btn">' + t('coachGo') + '</button></div>';
    coachEl.addEventListener('pointerdown', e => e.stopPropagation());
    const bs = coachEl.querySelectorAll('button');
    bs[0].onclick = () => { closeCoach(); coaching = false; coachLine = -1; go(() => { hist.go(hist.cur - 1); hist.items.length = hist.cur + 1; }); };
    bs[1].onclick = done;
    $('#wrap').appendChild(coachEl); bs[0].focus();
  });
}

/* ---------- Hints: the kit keeps the state and the slider, the game says what every step tells ---------- */
function hintOk() { return canMove() && !thinking; }
const hints = K.hints({
  range: '#rngHint', ticks: '#hintTicks',
  solve: done => eng.ask({ n: G.n, moves: moves(), level: 6, ms: 1200 }, r => done(r)),
  onLevel: n => { S.hd = n; save(); },
  onCount: () => save(),
  draw: h => {
    $('#hintUsed').textContent = h.used ? t('hintUsed', { n: h.used }) : '';
    $('#bHintOff').disabled = !h.data && !h.busy;
    const ln = s => '<div class="ln"><i></i><span>' + s + '</span></div>';
    let html = '';
    if (h.busy) html = t('hintBusy') + '<span class="think"></span>';
    else if (!h.data) html = '<p class="hint">' + t('hintIdle') + '</p>';
    else {
      const d = h.data, lv = h.level(), v = Math.round(d.score), info = d.info, me = E.side();
      let s = v > 0 ? t('hWin', { n: boxes(v) }) : v < 0 ? t('hLose', { n: boxes(-v) }) : t('hDraw');
      s += ' <small>(' + (d.exact ? t('hExact') : t('hAbout')) + ')</small> ';
      const safe = E.safeMoves().length, cc = chainCount();
      if (E.takeable()) s += t('hTake');
      else if (safe) s += t('hSafe', { n: safe }) + ' ' + t('hRule', { p: t(wantEven(me) ? 'even' : 'odd'), k: cc.long });
      else s += t('hNoSafe');
      html = ln(s);
      if (lv >= 2) {
        let p;
        if (info.takes) p = t('pTake');
        else if (E.takeable()) p = t('pDecline');
        else if (info.safe) p = t('pSafe') + (safe > 1 ? ' ' + t('pFight') : '');
        else p = t('pGive', { w: what(chainOf(d.move), info.gives) });
        html += ln(p);
      }
      if (lv >= 3) html += ln(t('hLine', { l: '<b>' + lineName(d.move) + '</b>' }));
    }
    $('#hintOut').innerHTML = html;
    if (ready) paint();
  },
});
function askHint() { if (!hintOk()) { K.toast(t('hintNone')); return; } hints.ask(G.n + ':' + moves().join('.')); }

/* ---------- Drawing ---------- */
const U = 100, M = 40, svgNS = 'http://www.w3.org/2000/svg';
const board = $('#board');
function xy(r, c) { return [M + c * U, M + r * U]; }
function seg(e) { const p = ends(e), a = xy(p[0], p[1]), b = xy(p[2], p[3]); return a.concat(b); }
function buildBoard() {
  const w = G.n * U + 2 * M;
  board.setAttribute('viewBox', '0 0 ' + w + ' ' + w);
  board.setAttribute('tabindex', '0');
}
function line(e, cls) { const s = seg(e); return '<line class="' + cls + '" x1="' + s[0] + '" y1="' + s[1] + '" x2="' + s[2] + '" y2="' + s[3] + '"/>'; }
/* the board of engine X into an svg; o: { chains, fresh, ghost, hint, zone, last, cursor } */
function boardSvg(X, o) {
  const n = G.n, sz = X.size(), out = [];
  for (let b = 0; b < sz.NB; b++) {
    const r = Math.floor(b / n), c = b % n, p = xy(r, c), ow = X.owner(b);
    if (ow >= 0) {
      out.push('<rect class="bx ' + col(ow) + (o.freshBox && o.freshBox.indexOf(b) >= 0 ? ' fresh' : '') + '" x="' + (p[0] + 6) + '" y="' + (p[1] + 6) + '" width="' + (U - 12) + '" height="' + (U - 12) + '" rx="6"/>');
      out.push('<text class="bxt ' + col(ow) + '" x="' + (p[0] + U / 2) + '" y="' + (p[1] + U / 2) + '">' + (o.names ? o.names[ow] : '') + '</text>');
    } else if (X.sides(b) === 3) out.push('<rect class="three" x="' + (p[0] + 6) + '" y="' + (p[1] + 6) + '" width="' + (U - 12) + '" height="' + (U - 12) + '" rx="6"/>');
  }
  if (o.zone) for (const b of o.zone) { const p = xy(Math.floor(b / n), b % n); out.push('<rect class="hz" x="' + (p[0] + 4) + '" y="' + (p[1] + 4) + '" width="' + (U - 8) + '" height="' + (U - 8) + '" rx="8"/>'); }
  if (o.chains) out.push(chainSvg(X));
  for (let e = 0; e < sz.E; e++) if (!X.drawn(e)) out.push(line(e, 'gd'));
  for (let e = 0; e < sz.E; e++) if (X.drawn(e)) out.push(line(e, 'ln' + (e === o.last && o.by && o.by[e] != null ? ' last ' + col(o.by[e]) : '') + (e === o.fresh ? ' new' : '')));
  if (o.ghost >= 0) out.push(line(o.ghost, 'ghost'));
  if (o.cursor >= 0) out.push(line(o.cursor, 'ghost'));
  if (o.hint >= 0) out.push(line(o.hint, 'hl'));
  for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) { const p = xy(r, c); out.push('<circle class="dot" cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>'); }
  return out.join('');
}
/* every group of boxes that will fall together: tinted, with its size in the middle box (red when it is open) */
function chainSvg(X) {
  const n = G.n, out = [];
  for (const ch of X.chains()) {
    const cls = ch.open ? ' open' : ch.loop ? ' loop' : ch.branch ? ' branch' : ch.boxes.length >= 3 ? ' long' : '';
    for (const b of ch.boxes) { const x = M + (b % n) * U, y = M + Math.floor(b / n) * U; out.push('<rect class="cz' + cls + '" x="' + (x + 10) + '" y="' + (y + 10) + '" width="' + (U - 20) + '" height="' + (U - 20) + '" rx="10"/>'); }
    const mid = ch.boxes.slice().sort((a, b) => a - b)[Math.floor(ch.boxes.length / 2)];
    out.push('<text class="chn' + cls + '" x="' + (M + (mid % n) * U + U / 2) + '" y="' + (M + Math.floor(mid / n) * U + U / 2) + '">' + ch.boxes.length + (ch.loop ? '°' : '') + '</text>');
  }
  return out.join('');
}
function byMap(k) { const m = {}; hist.items.slice(1, k + 1).forEach(x => { m[x.m] = x.by; }); return m; }
function paint() {
  const d = hints.data, lv = hints.level(), last = hist.cur > 0 ? hist.at().m : -1;
  let zone = null, hint = coachLine;
  if (d && hint < 0) { if (lv >= 3) hint = d.move; else if (lv === 2) zone = E.edgeBoxes(d.move).filter(b => b >= 0); }
  let freshBox = null;
  if (fresh >= 0) freshBox = E.edgeBoxes(fresh).filter(b => b >= 0 && E.owner(b) >= 0);
  board.innerHTML = boardSvg(E, { chains: S.chains, by: byMap(hist.cur), last, fresh, freshBox, ghost, cursor: document.activeElement === board ? cursor : -1, hint, zone, names: names1() });
  board.classList.toggle('busy', !canMove() || thinking);
  board.setAttribute('aria-label', t('boardLbl') + ' ' + G.n + ' × ' + G.n + ' · ' + E.score().join('-'));
}
function names1() { return G.opp === 'cpu' ? [G.human === 0 ? t('you')[0] : 'C', G.human === 1 ? t('you')[0] : 'C'] : ['1', '2']; }
function seatName(s) { return G.opp === 'cpu' ? (s === G.human ? t('you') : t('cpu')) : G.opp === 'self' ? t('cpu') + ' ' + (s + 1) : t(s ? 'player2' : 'player1'); }
function scoreStr() { const s = E.score(), h = G.opp === 'cpu' ? G.human : 0; return s[h] + '-' + s[1 - h]; }
function resultText() {
  const w = winner();
  if (w < 0) return t('drawn', { s: scoreStr() });
  if (G.opp === 'cpu') return t(w === G.human ? 'won' : 'lost', { s: scoreStr() });
  const s = E.score(); return t('wonP', { p: seatName(w), s: Math.max(s[0], s[1]) + '-' + Math.min(s[0], s[1]) });
}
function renderStatus() {
  const end = hist.atEnd() && E.over(), el = $('#status');
  el.classList.toggle('end', end); $('#bShare').hidden = !end;
  let s, sub = '';
  if (end) s = resultText();
  else if (coaching && !coachEl) s = t('coachBusy') + '<span class="think"></span>';
  else if (thinking) s = (G.opp === 'self' ? seatName(E.side()) : t('thinking')) + '<span class="think"></span>';
  else if (G.opp === 'cpu') s = hist.cur > 0 && hist.at().by === E.side() && !isCpu(E.side()) ? t('again1') : t('toMoveYou');
  else s = t('toMoveP', { p: seatName(E.side()) });
  if (!hist.atEnd()) sub = t('viewing', { n: hist.cur, m: hist.last() });
  else if (G.opp === 'self' && !end) sub = '';
  $('#statusText').innerHTML = s; $('#statusSub').textContent = sub;
  $('#bUndo').disabled = !hist.canBack(); $('#bRedo').disabled = !hist.canForward(); $('#bHint').disabled = $('#bHint2').disabled = !hintOk();
}
function renderBars() {
  const bot = G.opp === 'cpu' ? G.human : 0, sc = E.score(), on = E.over() ? -1 : E.side();
  [['#barBot', bot], ['#barTop', 1 - bot]].forEach(([id, s]) => {
    $(id + ' .mk').className = 'mk ' + col(s);
    $(id + ' .who').innerHTML = seatName(s) + (isCpu(s) ? ' <small>· ' + t('lv')[G.level] + '</small>' : '');
    $(id + ' .pts').textContent = sc[s];
    $(id).classList.toggle('on', s === on);
  });
}
function renderStats() {
  const k = S.n + '.' + S.level, a = Array.isArray(S.stats[k]) ? S.stats[k] : [0, 0, 0];
  $('#statLv').textContent = S.n + '×' + S.n + ' · ' + t('lv')[S.level];
  $('#stat').innerHTML = ['statW', 'statD', 'statL'].map((x, i) => '<div><b>' + a[i] + '</b><span>' + t(x) + '</span></div>').join('');
}
function renderParity() {
  const cc = chainCount(), D = (G.n + 1) * (G.n + 1), me = E.side();
  $('#parTag').textContent = 'dots ' + D;
  $('#parity').textContent = 'safe lines   ' + E.safeMoves().length + '\nlong chains  ' + cc.long + '\nloops        ' + cc.loops + '\nshort        ' + cc.short + '\nforked       ' + cc.groups +
    '\ndots+long    ' + (D + cc.long) + ' (' + ((D + cc.long) % 2 ? 'odd' : 'even') + ')' + '\nplayer 1 wants even, player 2 odd' + '\nto move      player ' + (me + 1) + ', ' + ((D + cc.long) % 2 === (me === 0 ? 0 : 1) ? 'on track' : 'needs a change');
}
function render() { paint(); renderBars(); renderStatus(); renderStats(); renderParity(); renderAn(); }

/* ---------- Review after the game ---------- */
function renderAn() {
  const end = E.over() && hist.last() > 0 && (hist.atEnd() || G.an);
  $('#cardAn').hidden = !(end || G.an);
  if (!G.an) { $('#anOut').innerHTML = ''; $('#anTag').textContent = ''; $('#bAn').hidden = false; return; }
  $('#bAn').hidden = true;
  const all = moves(hist.last()), bad = G.an.filter(x => x.loss >= 1), lost = bad.reduce((a, x) => a + x.loss, 0);
  const f = G.an.length ? Math.round(100 * G.an.filter(x => x.loss < 0.5).length / G.an.length) : 100;
  let html = '<p class="ansum">' + t('anSum', { f, b: bad.length, x: Math.round(lost * 10) / 10 }) + '</p>';
  const tp = turning();
  if (tp) {
    X2.set(G.n, G.n, all.slice(0, tp.k));
    html += '<svg class="anmini board" viewBox="0 0 ' + (G.n * U + 2 * M) + ' ' + (G.n * U + 2 * M) + '">' + boardSvg(X2, { chains: true, by: byMap(tp.k), names: names1(), ghost: -1, hint: -1, cursor: -1, last: -1, fresh: -1 }) + '</svg>';
    const cc = tp.cc;
    html += '<p class="ansum">' + t('anTurn', { k: tp.k, c: t('anChains', { l: cc.long, o: cc.loops, s: cc.short }) + (cc.groups ? t('anGroups', { g: cc.groups }) : ''), who: cap1(G.opp === 'cpu' ? (tp.seat === G.human ? t('anYou') : t('anCpu')) : t('anP', { n: tp.seat + 1 })) }) + '</p>';
  }
  if (bad.length) html += '<div class="anlist">' + bad.map(x => '<span class="n">' + (x.k + 1) + '</span><button type="button" data-k="' + x.k + '" data-b="' + x.best + '">' + lineName(all[x.k]) + ' · ' + t('anBest', { l: lineName(x.best) }) + '</button><span class="l bad">' + t('anLoss', { x: Math.round(x.loss * 10) / 10 }) + '</span>').join('') + '</div>';
  else html += '<p class="ansum">' + t('anNone') + '</p>';
  $('#anOut').innerHTML = html;
  $('#anTag').textContent = t('anTag', { n: G.an.length });
}
function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
const X2 = DotsBoxesEngine();
/* the first position where nothing could be taken and no safe line was left: someone had to open a chain */
function turning() {
  const all = moves(hist.last());
  for (let k = 0; k <= all.length; k++) {
    X2.set(G.n, G.n, all.slice(0, k));
    if (!X2.over() && !X2.takeable() && !X2.safeMoves().length) {
      const ch = X2.chains().filter(c => !c.open);
      return { k, seat: X2.side(), cc: { long: ch.filter(c => !c.loop && !c.branch && c.boxes.length >= 3).length, loops: ch.filter(c => c.loop).length, short: ch.filter(c => !c.loop && !c.branch && c.boxes.length < 3).length, groups: ch.filter(c => c.branch).length } };
    }
  }
  return null;
}
function analyse() {
  const all = moves(hist.last()), at = [];
  for (let k = 0; k < all.length; k++) {
    X2.set(G.n, G.n, all.slice(0, k));
    if (G.opp === 'cpu' && X2.side() !== G.human) continue;
    if (X2.moves().length > 1) at.push(k);
  }
  const my = ++seq; $('#bAn').disabled = true;
  eng.ask({ kind: 'an', n: G.n, moves: all, at, ms: G.n <= 4 ? 400 : 250 }, r => {
    if (my !== seq) return;
    $('#bAn').disabled = false; G.an = r || []; renderAn();
  }, i => { $('#anOut').innerHTML = '<p class="hint">' + t('anBusy', { a: i, b: at.length }) + '<span class="think"></span></p>'; });
  $('#anOut').innerHTML = '<p class="hint">' + t('anBusy', { a: 0, b: at.length }) + '<span class="think"></span></p>';
}
$('#cardAn').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  const an = G.an; go(+b.dataset.k); G.an = an; coachLine = +b.dataset.b; paint(); renderAn();
  $('#board').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});

/* ---------- Playing a line with a finger, a mouse or the keyboard ---------- */
function nearest(px, py) {
  let best = -1, bd = 1e9; const sz = E.size();
  for (let e = 0; e < sz.E; e++) {
    if (E.drawn(e)) continue;
    const s = seg(e), dx = s[2] - s[0], dy = s[3] - s[1];
    let u = ((px - s[0]) * dx + (py - s[1]) * dy) / (dx * dx + dy * dy); u = Math.max(0, Math.min(1, u));
    const qx = s[0] + u * dx - px, qy = s[1] + u * dy - py, d = qx * qx + qy * qy;
    if (d < bd) { bd = d; best = e; }
  }
  return bd <= (U * 0.5) * (U * 0.5) ? best : -1;
}
function pt(ev) { const p = board.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(board.getScreenCTM().inverse()); return [q.x, q.y]; }
let pressing = false;
board.addEventListener('pointerdown', ev => {
  if (!canMove() || thinking) return;
  pressing = true; board.setPointerCapture(ev.pointerId); const p = pt(ev); ghost = nearest(p[0], p[1]); paint();
});
board.addEventListener('pointermove', ev => {
  if (!canMove() || thinking) return;
  const p = pt(ev), g = nearest(p[0], p[1]);
  if (!pressing && ev.pointerType !== 'mouse') return;
  if (g !== ghost) { ghost = g; paint(); }
});
board.addEventListener('pointerup', () => { if (!pressing) return; pressing = false; const g = ghost; ghost = -1; if (g >= 0 && canMove() && !thinking) play(g, 'human'); else paint(); });
board.addEventListener('pointercancel', () => { pressing = false; ghost = -1; paint(); });
board.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse' && !pressing && ghost >= 0) { ghost = -1; paint(); } });
board.addEventListener('focus', () => { if (cursor < 0 || E.drawn(cursor)) cursor = E.legal()[0] ?? -1; paint(); });
board.addEventListener('blur', () => paint());
board.addEventListener('keydown', ev => {
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
  if (dir) {
    ev.preventDefault(); ev.stopPropagation();
    if (cursor < 0) { cursor = E.legal()[0] ?? -1; paint(); return; }
    const s = seg(cursor), cx = (s[0] + s[2]) / 2, cy = (s[1] + s[3]) / 2;
    let best = -1, bd = 1e9;
    for (const e of E.legal()) {
      if (e === cursor) continue;
      const q = seg(e), x = (q[0] + q[2]) / 2 - cx, y = (q[1] + q[3]) / 2 - cy, along = x * dir[0] + y * dir[1];
      if (along <= 0) continue;
      const d = along + 2 * Math.abs(x * dir[1] - y * dir[0]);
      if (d < bd) { bd = d; best = e; }
    }
    if (best >= 0) { cursor = best; paint(); }
  } else if ((ev.key === 'Enter' || ev.key === ' ') && cursor >= 0) {
    ev.preventDefault(); if (canMove() && !thinking && !E.drawn(cursor)) play(cursor, 'human');
  }
});

/* ---------- Settings card ---------- */
const segSize = K.seg('#segSize', v => { S.n = +v; renderSettings(); renderStats(); save(); });
const segOpp = K.seg('#segOpp', v => { S.opp = v; renderSettings(); save(); });
const segFirst = K.seg('#segFirst', v => { S.first = v; renderSettings(); save(); });
function lvPic(i) {
  let s = '<svg viewBox="0 0 34 20" aria-hidden="true">';
  for (let k = 0; k < 3; k++) for (let r = 0; r < 2; r++) { const idx = r * 3 + k; s += '<rect x="' + (1 + k * 11) + '" y="' + (1 + r * 9) + '" width="10" height="8"' + (idx < i ? ' class="f"' : '') + '/>'; }
  return s + '</svg>';
}
function renderSettings() {
  segSize.draw(S.n); segOpp.draw(S.opp); segFirst.draw(S.first);
  $('#sizeDesc').textContent = t('sizeDesc')[S.n];
  $('#lvWrap').hidden = S.opp === 'human'; $('#firstWrap').hidden = S.opp !== 'cpu';
  $('#levels').innerHTML = [1, 2, 3, 4, 5, 6].map(i => '<button type="button" class="lv" data-lv="' + i + '" aria-pressed="' + (i === S.level) + '">' + lvPic(i) + '<span>' + t('lv')[i] + '</span></button>').join('');
  $('#lvName').textContent = S.opp !== 'human' ? t('lv')[S.level] : '';
  $('#lvDesc').textContent = t('lvDesc')[S.level];
  $('#oSound').checked = S.sound; $('#oCoach').checked = S.coach; $('#oChains').checked = S.chains;
  $('label[for="oCoach"]').textContent = t(K.theme.isNerd() ? 'oCoachN' : 'oCoach');
  $('#rulesList').innerHTML = t('rules').map(x => '<li>' + x + '</li>').join('');
  $('#tipsList').innerHTML = t('tips').map(x => '<li>' + x + '</li>').join('');
}
function applyLang() { t.apply(); renderSettings(); if (ready) { hints.draw(); render(); } }

/* ---------- Sharing: the whole game in the part of the link after # ---------- */
function shareUrl(res) {
  const n = res ? hist.last() : hist.cur;
  return K.share.url({
    n: G.n, m: moves(n).map(x => x.toString(36).padStart(2, '0')).join(''),
    o: G.opp === 'cpu' ? 'c' + G.level + (G.human === 0 ? 'a' : 'b') : G.opp === 'self' ? 's' + G.level : 'h',
  });
}
function fromShare(p) {
  if (!p || !p.has('n')) return null;
  const n = +p.get('n'), m = p.get('m') || '', o = p.get('o') || 'c4a';
  if (SIZES.indexOf(n) < 0 || !/^([0-9a-z]{2})*$/.test(m) || m.length > 400) return null;
  const lv = +o[1] >= 1 && +o[1] <= 6 ? +o[1] : 4;
  return { n, opp: o[0] === 'h' ? 'human' : o[0] === 's' ? 'self' : 'cpu', level: lv, human: o[2] === 'b' ? 1 : 0, moves: (m.match(/../g) || []).map(x => parseInt(x, 36)), counted: true };
}
function openShared(g) { S.n = g.n; S.opp = g.opp; S.level = g.level; if (g.opp === 'cpu') S.first = g.human === 0 ? 'me' : 'cpu'; renderSettings(); newGame(g); K.share.clear(); }
function shareResult() {
  if (!E.over()) return;
  const w = winner(), v = { l: t('lv')[G.level], s: scoreStr(), r: resultText() };
  const lineTxt = G.opp !== 'cpu' ? t('sh2p', v) : w < 0 ? t('shDraw', v) : w === G.human ? t('shWon', v) : t('shLost', v);
  K.share.send({ title: 'Sly Dots and Boxes', text: lineTxt + ' ' + t('shSee'), url: shareUrl(true), by: t('shBy'), copied: t('resCopied') });
}

/* ---------- Controls ---------- */
$('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
$('#bHint').onclick = $('#bHint2').onclick = askHint;
$('#bHintOff').onclick = () => hints.clear();
$('#bAn').onclick = analyse;
const running = () => hist.last() > 0 && !E.over() && G.opp !== 'self';
K.twoStep($('#bStart'), () => t('newGame'), () => t('newSure'), () => newGame(), running);
K.twoStep($('#bNew'), () => t('again'), () => t('sure'), () => newGame({ n: G.n, opp: G.opp, level: G.level, human: G.human }), running);
$('#levels').onclick = e => { const b = e.target.closest('.lv'); if (!b) return; S.level = +b.dataset.lv; renderSettings(); renderStats(); save(); };
$('#oSound').onchange = e => { S.sound = e.target.checked; save(); if (S.sound) sfx('move'); };
$('#oCoach').onchange = e => { S.coach = e.target.checked; save(); };
$('#oChains').onchange = e => { S.chains = e.target.checked; save(); paint(); };
$('#bLink').onclick = () => K.copy(shareUrl(), t('linkCopied'));
$('#bShare').onclick = shareResult;
$('#bStatReset').onclick = () => { S.stats = {}; renderStats(); save(); };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); undo(); } else if (e.key === 'ArrowRight') { e.preventDefault(); redo(); }
  else if (e.key === 'h' || e.key === 'H') askHint();
});
K.langButtons(lang => { S.lang = lang; applyLang(); save(); });
K.theme.init(() => { renderSettings(); render(); });
K.autosave(save);
K.update();
K.share.onLink(p => { const g = fromShare(p); if (g) { openShared(g); K.toast(t('loaded')); } });

/* ---------- Start ---------- */
hints.setLevel(S.hd);
applyLang();
log('Sly Dots and Boxes engine ready · own code, no libraries · kit ' + K.version);
log('net: no requests to others · CSP default-src \'none\' · storage: localStorage only');
let msg = '';
const shared = fromShare(K.share.read());
ready = true;
if (shared) { openShared(shared); msg = 'loaded'; }
else if (st.game && Array.isArray(st.game.moves)) { try { newGame(st.game); if (hist.last() > 0) msg = 'resumed'; } catch (e) { newGame(); } }
else newGame();
if (msg) K.toast(t(msg));
window.SlyDotsAndBoxesDebug = { E, S, get G() { return G; }, get hist() { return hist; }, hints, play, shareUrl, newGame, lineName, analyse, eng };
})();
