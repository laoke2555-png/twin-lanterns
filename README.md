# twin-lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laoke2555-png/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laoke2555-png/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference hunt across four hand-drawn scenes:
a dusk lantern market, a lighthouse point, a corner bakery and a
night-garden observatory. Each scene is shown twice, side by side, with
7–10 differences hidden in the changed picture. Click a difference in
either panel to ring it on both; a big counter tracks how many are left.
Wrong clicks cost points and seconds, streaks pay extra, hints pulse a
gold ring, and clearing a scene banks a time bonus. Mouse or keyboard
(arrows + Enter, H hint, P pause), synthesised chimes, no assets, no
network — every picture is drawn with canvas shapes in `game/src/scenes.js`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
# (or just open game/index.html)
```

Hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/src/` — the game (config, scenes, state,
  render, input, audio, screenshot staging), plain ES modules.
- `screenshots/` — four real renders of the game (`shots.json` lists the
  `?shot=` states they were taken from).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
