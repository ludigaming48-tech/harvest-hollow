# Harvest Hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ludigaming48-tech/harvest-hollow/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200/leaderboard)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ludigaming48-tech/harvest-hollow/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Harvest Hollow is an original gardening game for the make.fun best gardening game bounty. You are the gardener of a sunny hollow garden: three raised beds, twelve plots, a tool shed, a scarecrow post and a pond at the edge. Plant seeds, keep the soil wet, harvest when ripe, sell for coins — and reach 400 coins by the end of Day 28 to win the Harvest Festival.

## How it plays

- **Four crops, four schedules.** Radish (2 days, 3 coins a seed, sells for 6), Carrot (3 days, 5 → 12), Sunflower (4 days, 8 → 22, doubled to 44 in Summer), Pumpkin (6 days, 12 → 40, needs water every day).
- **Water and soil carry between days.** Watering adds moisture; a wet plot grows at the end of the day, a dry plot stalls and its soil cracks pale. Rain waters everything for free; cloudy days do not dry the soil.
- **Risk.** Weeds sprout on planted plots and stop growth until pulled. On days 7, 14 and 21 a crow visits at midday and eats the most valuable ripe crop — unless you own the Scarecrow.
- **Harvest streak.** Each day with at least one harvest raises your streak (up to x3) and multiplies every sale. A day with no harvest, or a weed left overnight, resets it.
- **Upgrades.** Big Can (60 coins, waters a 2x2 block), Sprinkler (90, +1 moisture every morning), Scarecrow (70, the crow never eats again).
- **Season.** Summer lasts 28 days; each day is 75 seconds of daylight, or end it early with N. Reach 400 coins and the festival ends the season at once.

## Controls

- Mouse: move the gardener; click a plot to use the tool in hand.
- 1–4: pick a seed. 5 or C: watering can. 6 or H: harvest hand.
- Space: use the tool on the plot under the gardener. N: end day. P: pause. M: mute. R: restart.
- Click a seed card to pick it; click a shop chip to buy a seed or an upgrade.

## Run it

```sh
# serve game/ with any static server, then open http://localhost:8080
node serve.js
```

Or open `game/index.html` through any static file server. The game is plain files only — no network requests, no build step. All art is drawn with canvas vector shapes and all sounds are synthesized with the Web Audio API.

## Check

Check result (measured 2 Dec 2026 ~05:12 WIB, `makefun check --kit <kit> --repo . --worktree`, no transcripts — the parent bundles those): **4 passed, 1 failed, 15 skipped**. Passed: competition_open, snapshot, license_osi (MIT), entrypoint (main.ts, node22). The single failure is transcripts_present, expected here because no `--transcripts` bundle was given; the parent re-runs the check with the bundle. Game logic test: 12/12 passed headlessly (radish ripe after 2 watered days, dry plot stalls, sunflower Summer double 44, streak x2 pays 24, weed stops growth until pulled, crow eats the most valuable ripe crop, streak rises/resets, weather deterministic, rain fills plots). `main.ts` run twice into two folders produced byte-identical dossier.json files. Screenshots: 4 real renders, 1280x800 each, 117–130 KiB each.
