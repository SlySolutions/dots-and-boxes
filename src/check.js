/* Sly Dots and Boxes' own check, run in the page by kit/check.py. It plays through the parts of the game: a line with the
   pointer, the computer's answer from a Worker, a hint in steps, take back and forward, the share link, the coach,
   storage, a whole game between two computer levels, and the review afterwards. Ends in 'ok'; an error is the reason. */
const D = SlyDotsAndBoxesDebug, $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const need = (ok, why) => { if (!ok) throw new Error(why); };
const until = async (fn, why, n) => { for (let i = 0; i < (n || 200); i++) { if (fn()) return; await sleep(50); } throw new Error('waited in vain: ' + why); };
const tap = e => {
  /* a press and a release on the middle of line e, as a finger would */
  const b = $('#board'), vb = b.viewBox.baseVal, r = b.getBoundingClientRect(), n = D.G.n, Hn = (n + 1) * n;
  let x, y;
  if (e < Hn) { x = 40 + (e % n) * 100 + 50; y = 40 + Math.floor(e / n) * 100; } else { const k = e - Hn; x = 40 + (k % (n + 1)) * 100; y = 40 + Math.floor(k / (n + 1)) * 100 + 50; }
  const cx = r.left + x / vb.width * r.width, cy = r.top + y / vb.height * r.height;
  for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: cx, clientY: cy, pointerId: 1, pointerType: 'touch' }));
};

/* 3 x 3 against level 4, you start: one line by touch, the computer answers from a Worker */
$('#segSize [data-v="3"]').click(); $('#segOpp [data-v="cpu"]').click(); $('#segFirst [data-v="me"]').click();
document.querySelector('.lv[data-lv="4"]').click(); $('#oCoach').checked = false; $('#oCoach').dispatchEvent(new Event('change'));
$('#bStart').click();
need(D.G.n === 3 && D.G.level === 4 && D.hist.last() === 0, 'new game 3 x 3 at level 4');
tap(0);
need(D.hist.last() >= 1 && D.hist.items[1].m === 0, 'the line under the finger was drawn');
await until(() => D.hist.last() >= 2 && D.E.side() === 0, 'the answer of the computer');
need($('#term').textContent.indexOf('· worker') > 0, 'the engine did not run in a Worker');

/* a hint at the fullest step names a line and lights it up, counted once */
$('#rngHint').value = 3; $('#rngHint').dispatchEvent(new Event('input'));
$('#bHint2').click();
await until(() => document.querySelectorAll('#board .hl').length === 1, 'the hint');
need(/[a-d][1-4]-[a-d][1-4]/.test($('#hintOut').textContent), 'the hint names the line: ' + $('#hintOut').textContent);
$('#bHint2').click(); await sleep(100);
need(D.hints.used === 1, 'a hint for one position is counted once');

/* take back skips the computer, forward brings it back; the share link holds the game */
const n0 = D.hist.cur;
$('#bUndo').click(); need(D.hist.cur === 0 && !$('#bRedo').disabled, 'take back');
$('#bRedo').click(); need(D.hist.cur === n0, 'forward');
const url = D.shareUrl();
need(/#n=3&m=00([0-9a-z]{2})+&o=c4a$/.test(url), 'share link: ' + url);

/* the coach: opening the chain of three along the top is stopped while safe lines are left. From a link */
location.hash = '#n=3&m=' + [0, 1, 2, 3, 4, 5, 9, 10, 11, 16, 19, 20].map(x => x.toString(36).padStart(2, '0')).join('') + '&o=c6a';
await until(() => D.G.level === 6 && D.hist.last() === 12 && location.hash === '', 'the game from the link');
need(D.G.opp === 'cpu' && D.E.side() === 0, 'you are to move after the link');
$('#oCoach').checked = true; $('#oCoach').dispatchEvent(new Event('change'));
const give = 12;
need(D.E.describe(give).gives === 3, 'line 12 gives away three boxes');
D.play(give, 'human');
await until(() => !!document.querySelector('.coach'), 'the coach');
need(document.querySelectorAll('#board .hl').length === 1, 'the coach lights up a better line');
document.querySelector('.coach .btn.primary').click();
need(D.hist.last() === 12 && !document.querySelector('.coach'), 'the coach took the line back');

/* a whole game on 5 x 5, the computer against itself, then the review */
$('#segSize [data-v="5"]').click(); $('#segOpp [data-v="self"]').click(); document.querySelector('.lv[data-lv="3"]').click();
$('#bStart').click(); $('#bStart').click();
await until(() => D.E.over(), 'the end of a game between two computers', 1200);
const sc = D.E.score();
need(sc[0] + sc[1] === 25 && D.hist.last() === 60, 'all 25 boxes and 60 lines: ' + sc + ' ' + D.hist.last());
need($('#status').classList.contains('end') && !$('#cardAn').hidden, 'the end of the game on the page');
$('#bAn').click();
await until(() => D.G.an && $('.ansum'), 'the review', 1200);
need(JSON.parse(localStorage.getItem('slydotsandboxes_v1')).G.moves.length === 60, 'the game is in storage');
$('#segOpp [data-v="cpu"]').click();
return 'ok';
