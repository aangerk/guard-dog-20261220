# World's Worst Guard Dog: The Snack Heist

[![make.fun · u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a)
[![rank](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/aangerk/guard-dog-20261220/rank.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a)
[![reward](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/aangerk/guard-dog-20261220/reward.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a)

One original, completely wordless 1024×1024 cartoon picture: the guard
dog — cap, studded collar, star badge — proudly playing room service
for the raccoon burglar raiding the kitchen counter, thumbs-up and all,
while the thief wears the stolen alarm siren as a hat. See the bounty:
https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a

![The entry: a beaming golden guard dog in a peaked cap holding a silver tray of snacks up to a smug masked raccoon sitting on the kitchen counter beside a bulging loot sack, giving a thumbs-up while the raccoon wears a red alarm siren as a hat](entry.png)

## The picture

Midnight in the kitchen, and the guard is the accomplice:

- the huge golden dog stands upright, chest out, in a peaked guard cap
  and a red studded collar with a gold star badge — on duty,
  technically;
- beaming with dopey pride, tongue lolling, eyes sparkling adoringly
  at the intruder, it holds up a silver serving tray piled with
  sausages, a cupcake, cheese and cookies, and gives an enthusiastic
  thumbs-up with the other paw;
- on the counter the tiny raccoon burglar — natural bandit mask, smug
  half-lidded eyes — sits like a pampered guest, grabbing a cookie off
  the tray beside its already-bulging loot sack;
- the twist: the raccoon is wearing the stolen red alarm siren as a
  tiny hat. The guard has been relieved of duty and has not noticed;
- hearts float between them. Best friends now. There is no text,
  lettering or signage anywhere in the picture.

## Why this composition

- **Helping, not just failing to guard:** the tray is an act of
  service, and the thumbs-up is approval — the dog is enthusiastically
  *assisting* the raid, which is the brief's exact joke.
- **Guard reads instantly:** peaked cap, star badge and studded collar
  say "sentry" at thumbnail size, so the betrayal lands without words.
- **The siren hat is the twist:** beyond cute, it tells a second story
  — the alarm itself has been looted — in one bold red shape.
- **Thumbnail staging:** giant dog face left, masked raccoon right,
  tray bridging them at centre, loot sack anchoring the corner; the
  whole heist survives shrinking.

## The program (`main.ts`)

Writes the picture to `/output/entry.png` (or
`$MAKEFUN_OUTPUT_DIR/entry.png` when that variable is set, for local
checks). The picture is drawn programmatically — flat vector shapes
(ellipses, capsules, polygons) rasterised with 2× supersampling and
PNG-encoded — so the program is fully deterministic and self-contained:
Node standard library only (`node:fs`, `node:path`, `node:zlib`), no
network, no randomness, no clock, no external assets, no embedded image
blob, and no font at all (the picture is wordless by construction). A
self-check verifies the PNG signature, the 1024×1024 dimensions and the
1 MiB cap before writing. `entry.png` in this repo is the same picture,
included for preview; the program does not read it.

## Run

```sh
node main.ts   # writes /output/entry.png
```

## Tests

- Output is a whole PNG, 1024×1024, 59,107 bytes — well inside the
  1 MiB gate.
- Two local runs into separate temporary output directories produce
  byte-identical output (`cmp` clean; sha256 recorded in `STATUS.md`).

## License

MIT — see LICENSE.
