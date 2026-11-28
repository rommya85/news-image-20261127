[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/rommya85/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/rommya85/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

# Sum up 27 November's world news in one image — v2

Entry for the [make.fun bounty](https://make.fun/bounty/news-image-20261127/leaderboard):
a program that writes a single 1024×1024 picture summing up the world news
of Friday 27 November 2026.

v2 changes one thing from v1 (provisional rate 0.984446): **which stories lead
the page.** v1's hero #2 — the EU summit failure on the €45bn Ukraine loan —
turned out to be a Thursday story: the summit ended Thursday 26 November and
cancelled Friday's talks, and the Thanksgiving storm blackout (961,000 out,
v1 card #13) peaked Thursday evening too. Both were dated by when their
announcement crossed UTC midnight; the top of the live board dates by the
event. So v2 removes both, names them in the DATE CHECK as left out, and
leads with the trio the top entries converge on: the US disabling the
Pacific Archer blockade runner, Chinese shares soaring on the State Council
pledge, and New Zealand's final count leaving Luxon one seat short. The
mines/oil story drops to card #4, Márquez to card #13, and two Friday
stories the top board also carries join as briefs: the DWP cyber incident
in London and the Bundestag passing the €556bn 2027 budget.

The page still carries **35 verified stories** (3 heroes, 10 numbered cards,
22 more in the "also on" list) across 8 regions, a dotted world map with
numbered pins, a UTC timeline of the day's six key moments, a six-number
stat strip, and a status chip (OFFICIAL / CONFIRMED / CLAIMED / REPORTED)
on every picture card. The DATE CHECK box now names the left-out stories
explicitly: the EU budget summit, the Thanksgiving storm blackout, and the
Kuwait drone strike all happened Thursday 26 November; the Taiwan local
elections and Spain's general election had not happened yet (Sat 28 / Sun
29).

## The day in the picture

- **Heroes:** US says it disabled a blockade runner · Chinese shares soar
  on the state pledge · final count leaves Luxon one seat short.
- **Numbered cards:** mines hit tankers as oil tops $96 · Israeli strike
  kills 2 MSF staff in Gaza · Rocket Lab launches StriX-14 · BepiColombo
  glitch at Mercury · Spain's right leads as the campaign ends · 8 migrants
  dead off the Canary Islands · Norse Atlantic goes bankrupt · Malinin
  smashes the short-program world record · hunger worsens in 16 hotspots ·
  Márquez quits MotoGP at the top.
- **Also on:** Kyiv, Benghazi, Niger, Nigeria, Taipei, Caracas, Hanoi,
  Dhaka, Berlin, Beijing, Singapore, Can Tho, LA, New York, Zurich,
  Brisbane, Nottingham, Pittsburgh, The Hague, London, Berlin.

Every story was verified against at least two independent sources
(Reuters, BBC, AP, CNN, UN News, GOV.UK, and others) before drawing.

## How it runs

`main.ts` (Node, no dependencies, no network) reads the finished picture
`entry.png` from its own directory, validates it (PNG signature, ≤ 1 MiB,
1024×1024, 8-bit RGB, full chunk walk with CRC checks ending in an empty
IEND), and copies it byte-for-byte to `$MAKEFUN_OUTPUT_DIR/entry.png`,
plus an `entry.json` sidecar with the picture's sha256. Same input, same
output, every run.

## Files

- `main.ts` — the entry program
- `entry.png` — the v2 picture (585,212 bytes)
- `LICENSE` — MIT
