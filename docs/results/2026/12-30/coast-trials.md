# Coast Solo · Simulation checks

30 December 2026 · [Design proposal](https://github.com/alvarovillalbaa/driftwing/pull/20) · [Flight API](../../../flight-contract.md#coast-solo-trial)

The [study inputs](https://github.com/alvarovillalbaa/driftwing/blob/25428de14d9713cc76aea63dbdff857f56d129bc/docs/proposals/wind-trials/coast-study.md) start on `v2-coast-94-1` from [main at 7710b88](https://github.com/alvarovillalbaa/driftwing/commit/7710b88529a4fa1fc193d4384bfee0a6d6b6cbfa). The original flight blob was `65ed82770c4f36c80ba353f57c829ac9d0775f2b`. This change runs those steering inputs through Solo rules 1 and layout 1. The input tape never supplies coordinates, success flags or points to the aircraft.

Run from the root with Node 24.24.0, without installing packages.

```sh
node scripts/replay-coast.mjs
node scripts/replay-coast.mjs --json
node --test tests/unit/wind-trials.test.js
node scripts/check.mjs
git diff --check
```

## Five flights

Secure on the first tick after passing G8. Clearance measures the smallest horizontal distance beyond the selected spire's expanded collision cylinder. Distance to the flag uses the interpolated aircraft centre. The impact precedes that plane.

| Line | Additional left bank from 14.25 s | Ticks | Gates | Flag distance | Clearance | Base | Secured |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Usual | — | 4,570 | 8 | 18.91 | 31.74 | 1,743 | 820 |
| Cut | 0 s | 4,538 | 8 | 0.49 | 12.98 | 1,691 | 1,060 |
| Near | 0.25 s | 4,541 | 8 | 3.47 | 9.48 | 1,675 | 1,100 |
| Wide | 0.50 s | 4,544 | 8 | 6.77 | 6.18 | 1,653 | 860 |
| Impact | 1 s | 2,306 | 3 | — | 0 | 427 | 0 |

The near correction finishes three ticks later than the cut but earns **24 more total points**. It reaches the second closing target for an extra 40 at ×4. A half-second correction loses the pennant and still reaches every gate. The one-second correction crashes at z 901.43 and cannot set a record.

## Choosing when to Secure

| First tick after | Usual | Cut | Cut advantage |
| --- | ---: | ---: | ---: |
| Every gate | 1,993 | 2,001 | +8 |
| G4 and G8 | 2,373 | 2,381 | +8 |
| G8 only | 2,563 | 2,751 | +188 |
| Never | 1,743 | 1,691 | −52 |

All 14 focused Node tests passed. They include the five tapes, three ordinary comparison flights, deadline and roll edges, frame partitioning, failure precedence and campaign record rejection. Source validation checked six native modules, imports, 66 unique IDs and public assets. The JSON replay stream had SHA-256 `a31ce76f10abc885c09bdc93255b8bf5341c438fdc071796da3bab66ca2fd705` on this runtime.

## Review regression

The original implementation lost a second Roll if the distance lock opened between presses and the release frame had no physics step. The new test reproduces this on a fresh Coast flight at z 179.735 to 180.136. It failed before the change. Solo now consumes its queued edge directly, while ordinary flights retain the level latch. Both zero and quarter-tick releases rearm Roll. A held press stays blocked. All 15 focused tests pass and the replay digest above is unchanged.

## Remaining work

This is a simulation milestone. The browser still offers the existing campaign and free flight. The menu and restart paths in `game.js` call `rememberLevel`, and the ordinary result calls `keepRecord` and offers Next. A future Solo interface must bypass campaign selection, progression and writes, reset input on interruptions, and present Secure and the two routes. Check wing and rock visibility before exposing the route. No new browser, hardware, player, publication or deployment result is claimed here. The earlier closed qualification suites were left untouched.
