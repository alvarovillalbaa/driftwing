# Coast Solo · Player controls and presentation

30 December 2026 · [Wind Trials proposal](https://github.com/alvarovillalbaa/driftwing/pull/20) · [Simulation baseline](coast-trials.md) · [Flight contract](../../../flight-contract.md#coast-solo-trial)

The player can launch Coast from the menu, steer through the eight rings, take or skip the flag, secure a chain, read a result and retry. The comparison key remains `v2-coast-94-1`, layout 1, rules 1. This increment ends at the proposed first pilot review. Results stay in memory.

## Reproduce the focused checks

Run with Node 24.24.0, with no install, build or local server.

```sh
node --test tests/unit/wind-trials.test.js tests/unit/solo-game.test.js tests/unit/solo-renderer.test.js
node scripts/check.mjs
node scripts/replay-coast.mjs --json | sha256sum
git diff --check
```

All 27 cases passed. These comprise 15 simulation cases, 10 game-module cases and 2 rendering cases. Static validation checked 7 native modules and 82 unique HTML IDs. The replay stream retained SHA-256 `a31ce76f10abc885c09bdc93255b8bf5341c438fdc071796da3bab66ca2fd705`.

## From the actual menu handlers to the result

The Node harness runs the game module with controlled animation timestamps, DOM, storage, renderer and audio edges. It reuses the existing VM fixture. The five full runs use keyboard steering from the input tape and B after ring 8. They never inject motion, score or outcome. They reproduce the [simulation baseline](coast-trials.md) through the game callbacks.

| Line | Final tick | Total | Outcome |
| --- | ---: | ---: | --- |
| Usual | 4,570 | 2,563 | Finished wide |
| Cut | 4,538 | 2,751 | Finished with flag |
| Near | 4,541 | 2,775 | Finished with flag |
| Wide | 4,544 | 2,513 | Finished 1.77 m outside the flag target |
| Impact | 2,306 | 427 | Rock contact before flag plane, ineligible |

The impact check initially showed the missed fourth ring instead of identifying that the flight ended before the flag plane. The result now checks for an actual crossing before describing the route.

Separate boundary cases place an aircraft near a ring or ground to isolate one-shot input, secondary touch while steering, compatibility clicks, dropped time, pause, stale sound acknowledgement, retry, prior distance and a crash at 99%. The harness checks that Solo leaves the campaign selection and records alone.

The renderer cases sample the actual drawing code with recorded Canvas commands at 320 × 568, 568 × 320 and 1200 × 900. They check finite drawing coordinates, the flag and streamers before crossing, closing labels, the optional correction cue and unchanged flight objects.

## Limits

No new browser session, device test, CI workflow or hosted play check ran. Controlled commands cannot establish visual clearance, touch ergonomics, input latency or whether a pilot understands the route in time. Those need dedicated play checks before expanding beyond Coast. Prior generated-game acceptance remains tied to its original source. No ghost, permanent Solo record or additional trial is included.
