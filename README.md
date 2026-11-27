# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Iceland26/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Iceland26/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble on the Run** — a side-scrolling Thanksgiving escape game. You are the turkey, and dinner is cancelled: sprint 1000 metres of farm at dusk to the Freedom Gate while the farmer closes in behind you, carving knife in hand. Leap the ovens, duck the flying carving knives, snatch corn for points, and watch the farmer-danger meter — every trip lets him lunge closer, and three lives is all a turkey gets. Original canvas art, synthesised WebAudio sound, a seeded chase that replays identically, and deterministic screenshot scenes (`?shot=start|play|end|caught&seed=1`). No build step, no network, no external assets: open it and run.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — SPACE/CLICK jumps, DOWN ducks, ENTER starts, R restarts
# hand-in check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
