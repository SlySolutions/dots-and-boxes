# Sly Dots and Boxes

**Dots and Boxes against the computer, with hints that explain chains and control, in the browser.**
A single HTML file: no account, no cookies, no analytics, and nothing is sent to anyone. Can be installed as an app and works offline. Dutch and English.

Live at https://slysolutions.nl/dots-and-boxes/ (since 18 December 2026). Source: https://github.com/SlySolutions/dots-and-boxes

*Nederlands: zie [README.nl.md](README.nl.md). Design decisions (Dutch): [docs/BESLISSINGEN.md](docs/BESLISSINGEN.md).*

## What it is

The classic pencil-and-paper game (in Dutch: *kamertje verhuren*). Take turns drawing a line between two neighbouring dots. Whoever draws the fourth side of a box takes it and moves again. When every line is drawn, the most boxes wins.

It looks like a game of luck and is a game of counting: towards the end the board falls apart into chains and loops, and whoever is forced to open the first long chain usually loses. Sly Dots and Boxes is built to teach exactly that.

## What it does

- Boards of 3 × 3 (to learn; the top level plays it perfectly), 4 × 4, 5 × 5 (standard) and 7 × 7 boxes.
- Against the computer, two players on one screen, or watch the computer play itself.
- Six levels, each adding one idea: **Greedy** (mostly takes a box, otherwise any line), **Careful** (draws no third side while it can avoid it), **Thrifty** (gives away as little as possible), **Chains** (looks a few moves ahead), **Control** (looks further and leaves two boxes at the end of a chain), **Master** (as deep as the time allows; plays the end without a mistake).
- Drawing a line: press anywhere on the board and the nearest line shows in grey; slide to pick another one, let go to draw it. Thin lines, but the whole board is the touch area. Arrow keys and Enter work too.
- **Hint in three steps** behind a slider: the position (who wins with good play and by how much, the safe lines left, the long chain rule), the plan (take, leave two to keep control, play safe, give the smallest group, with that part of the board marked), the line.
- **Blunder coach** (on by default): after your line, before the reply. When the line costs at least a box it says why ("This line opens a chain of five. That costs you 5 boxes."), lights up a better line and lets you take it back.
- **Review** after the game: every move with a real choice worked out again, the mistakes in a list (tap one to jump there), and a small board of the turning point, the moment the safe lines ran out, with every chain and loop in view.
- **Chains on the board** (option): every group of boxes that will fall together, tinted, with its size.
- Back and forward through the game, a share link to any position, your score per board and level.
- The rules and four tips on the page itself.
- Themes: auto, light, dark and nerd, in the slysolutions.nl style. Nerd adds `chains.parity` (dots plus long chains, even or odd, and whether the player to move is on track), `engine.log` and 8-bit sound.

## The engine

Everything is in `src/engine.js`, own work without dependencies, one function that also runs in a Worker.

- **Board.** A position is the set of drawn lines (first the horizontal ones row by row, then the vertical ones) and a side counter per box. The value of a position is what the player to move can still win from there; it does not depend on the score so far.
- **Search.** Alpha-beta with a transposition table and iterative deepening on time. The knowledge of chains is in the choice of moves: a free box is taken at once; at the tail of an opened chain only two moves count (take, or leave the last two boxes with one line and keep control); a chain or loop needs to be opened in one way only.
- **Judging an open position.** The remaining safe lines are played in a random order (a fixed seed per position, so the same position always gets the same value), then the fight over the chains is worked out: the smallest group is given first, and the taker keeps control by leaving two boxes (four in a loop) where that pays.
- **Levels 1 to 3** use rules of thumb, levels 4 to 6 search with more depth and time (0.25, 0.7 and 1.8 seconds per move).

### Checked against a full count

`src/count.py` (Python, no code shared with the engine) works out the value of every possible position of a small board by counting everything, from the full board back to the empty one. `src/test_engine.py` lets the engine solve thousands of random positions per board and compares every value.

| Board (boxes) | Positions counted | Empty board (count) | Engine equal to the count |
|---|---|---|---|
| 1 × 1 | 16 | second player wins by 1 | 4000 of 4000 |
| 1 × 2 | 128 | draw | 4000 of 4000 |
| 2 × 2 | 4,096 | first player wins by 2 | 4000 of 4000 |
| 1 × 3 | 1,024 | second player wins by 1 | 4000 of 4000 |
| 2 × 3 | 131,072 | second player wins by 2 | 4000 of 4000 |
| 3 × 3 | 16,777,216 | second player wins by 3 | 1500 of 1500, and from the empty board itself: -3 |

Also 1 × 4, 1 × 5, 3 × 1 and 3 × 2: all equal. Where the engine says it calculated exactly, the line it picks is always one of the best.

Published values for these boards were not reachable when this was written (David Wilson's results page, the paper by Barker and Korf). What is published for larger boards: 4 × 5 is a draw with perfect play (Barker and Korf, 2011) and 3 × 5 is a win for the second player (Wilson, 2001). Those are beyond what the count can do here.

### Levels against each other

`src/test_levels.py` on 5 × 5, twelve games per pair, each side starting half of the time.

| Pair | Higher level | Boxes per game |
|---|---|---|
| Careful against Greedy | 12 won | +18.5 |
| Thrifty against Careful | 10 won, 2 lost | +9.3 |
| Chains against Thrifty | 12 won | +7.2 |
| Control against Chains | 7 won, 5 lost | +3.2 |
| Master against Control, both with their own thinking time | 9 won, 3 lost | +1.0 |
| Master against Thrifty | 12 won | +12.0 |

The first five rows used 300 ms per move for levels 4 to 6; the Master row used the times of the page (1.8 and 0.7 seconds). With the same time Control and Master are about even (5 won, 7 lost, +1.0): Master's edge is the longer search. Between strong players a game of Dots and Boxes is often decided by one or two boxes.

## Privacy by design

Nothing is sent to anyone. Fonts, pictures and sounds are inside the one HTML file (about 205 KB), and the page's own code cannot make a connection: the Content Security Policy is `default-src 'none'` without `connect-src`, so the browser itself stops anything from leaving the page. The engine runs in a Worker made from the page's own code (`worker-src blob:`).

What the browser does fetch, and only from the page's own folder: the page (`index.html`), and for installing and offline use `manifest.webmanifest`, `sw.js` and three icons. The share image `og-image.png` is fetched by apps that show a link preview, not by the page.

- Settings, the game you are on and your scores are kept in the local storage of the browser (`slydotsandboxes_v1`). The theme (`bb_theme`) is shared with the other Sly apps.
- A share link carries the game after the `#`; a browser never sends that part to a server. A damaged or made-up link is refused or read as a playable game.

## Tested

- `python3 src/kit/check.py`: opens the built page in Chrome without a window. No errors, every request to the page's own folder, all themes at 375 pixels wide without sideways scrolling and with the header on one line, both languages, offline, the button for a new version, and the game's own check (`src/check.js`): a line drawn with a finger, the computer's answer from a Worker, a hint in three steps, back and forward, the share link, the coach stopping a line that opens a chain (and taking it back), and a whole game computer against computer with the review.
- `python3 src/test_engine.py`: the engine against the full count (above). Needs the tables of `src/count.py` in `tables/` (made by the test itself up to 2 × 3; for 3 × 3 run `python3 src/count.py 3 3 tables/3x3.bin`, about a minute and 16 MB).
- `python3 src/test_games.py`: sixty random games through the page on all four boards: turns after a closed box, the score on the page, every box owned at the end, back to the start and forward to the end, the game in storage, share links opened again, and damaged links.
- `python3 src/test_levels.py`: the levels against each other on 5 × 5.
- The header measured at 320, 360 and 375 pixels in all themes and both languages: one line.

Not tested: drawing with a finger on a real phone (pointer events, tested with simulated touch and a phone-sized window).

## Build

```
python3 src/make_icon.py --sheet
python3 src/make_og.py
python3 src/build.py
python3 src/kit/check.py --shots docs/shots
```

`build.py` writes `site/dots-and-boxes/` (index.html, sw.js, manifest.webmanifest, .htaccess) from `src/game.json`, the game's own files and the copy of the Sly kit in `src/kit/`. `src/design_shots.py` makes `docs/design.png`, the pictures of the design.

## License

CC BY-NC-SA 4.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE); the name and the logo are excluded. Fonts: Manrope and Space Mono (SIL Open Font License 1.1). Dots and Boxes itself is a classic game in the public domain.
