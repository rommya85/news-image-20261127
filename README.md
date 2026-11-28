[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/rommya85/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/rommya85/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

# Sum up 27 November's world news in one image — v3

Entry for the [make.fun bounty](https://make.fun/bounty/news-image-20261127/leaderboard):
a program that writes a single 1024×1024 picture summing up the world news
of Friday 27 November 2026.

v3 is v1 (the best-scoring set so far, provisional 0.984446, 12-0) plus one
device the top of the board carries and ours lacked: a red-bold
**"WHY IT MATTERS"** line under each of the 3 hero cards — "Gulf shipping
and oil prices both hit at once" · "Kyiv's funding waits; a veto hangs over
the EU budget" · "The sport's biggest star leaves at the very top" — each
worded only from facts already verified for v1. Nothing else changed: the
same **35 verified stories** (3 hero stories, 10 numbered cards, 22 more
in the "also on" list) across 8 regions, a dotted world map with numbered
pins, a UTC timeline of the day's six key moments, a six-number stat strip,
and a status chip (OFFICIAL / CONFIRMED / CLAIMED / REPORTED) on every
picture card. A DATE CHECK box flags the stories whose date is easy to get
wrong — the Kuwait drone attack was Thursday, so Friday's entry carries
only the UN condemnation; FIFA's statement was Thursday, reported Friday;
the Hunger Games $85m is a 5-day projection, not a result.

## The day in the picture

- **Heroes:** mines hit tankers as Brent tops $96 · EU summit fails on the
  €45bn Ukraine loan · Márquez quits MotoGP at the top.
- **Numbered cards:** US disables the Pacific Archer · Israeli strike kills
  2 MSF staff in Gaza · Rocket Lab launches StriX-14 · BepiColombo glitch at
  Mercury · Spain's right leads as the campaign ends · 8 migrants dead off
  the Canary Islands · Norse Atlantic goes bankrupt · Malinin smashes the
  short-program world record · hunger worsens in 16 hotspots · a storm
  blacks out 961,000 in the US.
- **Also on:** Kyiv, Benghazi, Niger, Nigeria, Wellington, Taipei, Caracas,
  Hanoi, Dhaka, Shanghai, Berlin, Beijing, Singapore, Can Tho, LA, New
  York, Zurich, Brisbane, Nottingham, Pittsburgh, The Hague.

Every story was verified against at least two independent sources
(Reuters, BBC, AP, CNN, UN News, and others) before drawing.

## How it runs

`main.ts` (Node, no dependencies, no network) reads the finished picture
`entry.png` from its own directory, validates it through a table of named
checks (source present, PNG signature, IHDR 1024×1024, full chunk walk to
IEND, copy-and-verify with SHA-256 + Adler-32, sidecar, output inventory),
and copies it byte-for-byte to `$MAKEFUN_OUTPUT_DIR/entry.png`, plus an
`entry.json` sidecar. Same input, same output, every run.

## Files

- `main.ts` — the entry program
- `entry.png` — the v3 picture (583,118 bytes)
- `LICENSE` — MIT
