# Wind Trials · Verification plan

[Proposal and card index](README.md) · [Flight rules](rules.md) · [Engineering](engineering.md) · [Delivery](delivery.md)

**Evidence boundary.** The three control runs below and the [five Coast traces](coast-study.md) use the current game. All V cases, candidate budgets and human sessions below are proposed checks for later implementation. Existing [generated-edition qualification](../../results/2026/11-15/generated-v1/result.md) describes the earlier release only.

## Unchanged game controls

Reproduce the following with Node 24.24.0 on [7710b88](https://github.com/alvarovillalbaa/driftwing/commit/7710b88529a4fa1fc193d4384bfee0a6d6b6cbfa), [flight.js](../../../public/src/flight.js) blob `65ed82770c4f36c80ba353f57c829ac9d0775f2b`. These are new comparison inputs. Preserve the observed outputs as controls when a later change touches the corresponding path.

| Scenario | Observed outcome | Purpose |
| --- | --- | --- |
| Coast `v2-coast-29-1`, course, one Roll on call 721 | G1 at 627, roll completes at 846, lift 3.164 at 960, G2 missed at 1162. Finish at 4503, 5 passes, 3 misses, score 1,232. | Check ordinary roll award, lift, event sequence and streak behavior. |
| Red Canyon `v2-canyon-29-50`, course, neutral | First gate missed at 427, spire crash on call 516 at z 302.59. Score 0. | Hold impact precedence and ordinary crash eligibility constant. |
| Emerald Isles `v2-islands-7-1`, free, neutral | Flying at call 7,200, z 2,904.29 after 60 s, beyond course finish at 1,775. Score 0. | Catch trial cues, ghost or finish logic leaking into free flight. |

Feed this block to `node --input-type=module` from the repository root. Calls are one-based. On an impact the last call can cover a partial tick.

```js
import assert from 'node:assert/strict'
import { createFlight, stepFlight } from './public/src/flight.js'

for (const [id, mode, rollTick, expected] of [
  ['v2-coast-29-1', 'course', 721, [4503, 'finished', '1775.22', 5, 3, 1232]],
  ['v2-canyon-29-50', 'course', 0, [516, 'crashed', '302.59', 0, 1, 0]],
  ['v2-islands-7-1', 'free', 0, [7200, 'flying', '2904.29', 0, 0, 0]]
]) {
  let s = createFlight(id, mode)
  let tick = 0
  const events = []
  while (tick < 7200 && s.status === 'flying') {
    const previous = s.lastEvent?.id
    tick++
    s = stepFlight(s, { trick: tick === rollTick }, 1 / 120)
    if (s.lastEvent?.id !== previous) events.push([tick, s.lastEvent.type])
    if (rollTick && tick === 960) assert.equal(s.wind.y.toFixed(3), '3.164')
  }
  assert.deepEqual([tick, s.status, s.z.toFixed(2), s.passed, s.missed, s.score], expected)
  if (rollTick) assert.deepEqual(events.slice(0, 3), [[627, 'pass'], [846, 'trick'], [1162, 'miss']])
  else if (mode === 'course') assert.deepEqual(events, [[427, 'miss'], [516, 'crash']])
  else assert.deepEqual(events, [])
  console.log(id, expected)
}
```

## Acceptance by mechanic

For each row, add the smallest pure check under the current Node test layout or a focused shell/VM case for browser ownership. Use human play and actual device evidence for perception, input comfort and latency. Synthetic input traces can demonstrate a path, never that a person can identify or enjoy it.

| Case | Set up and action | Observable pass condition |
| --- | --- | --- |
| V01 | Fly both Coast paths. Repeat with 0.25, 0.50 and 1.00 s of additional left bank. | Two 8/8 routes, one nearer the spire. The first perturbation collects, the second loses only the flag and the last crashes before the plane. No forced turn. |
| V02 | Build 90, secure twice, miss. Compare with the same flight without securing. | 90 retained versus 90 lost. Base score agrees. A queued input cannot cash out twice. |
| V03 | Hit consecutive gates at the deadline and one tick later. Repeat with a missed gate and a held trick. | Inclusive deadline, late reset, ×4 ceiling. No refill from trick spam. Check 621 and 383 ticks at extreme levels. |
| V04 | Finish a roll 0, 11 and 12 ticks before a pass. Try an impact on completion and a roll with insufficient clearance. | First two earn one timing addition each. The third earns ordinary roll points only. Impact and rejected rolls cannot generate a completion. |
| V05 | Reach both Tour stops via keyboard and touch. Wait a minute, change focus and double-activate the same option. | Three unique valid choices per stop. Time stands still. Only one pick commits. A retry preserves the pick and cannot duplicate prior totals. |
| V06 | With the same valid gate, enable neither, either or both equipment predicates. Inspect all 27 Tour/pair fixtures. | Kit additions are 0, 15, 10 or 50. Lift + Thread on an otherwise plain cut at ×3 yields 420. Every pairing has a reachable payoff. |
| V07 | Fly centre, dry and roll-limited segments with a repeated technique. Disable all kit overlays. | No single input earns all emblems. All ordinary gates remain physically passable with each choice. |
| V08 | Accumulate 59 qualifying ticks, leave lift and return for 60. Request both spends together. Re-enter lift. | Counter resets on exit, charge becomes usable next tick, Shelter wins a tie, one fill and one spend per leg. |
| V09 | Inspect approach, closest point and recovery on the two routes with steady camera, sound off and lower detail. | Visible decision aid ≥2.5 s before the necessary turn, clear hazard silhouette and unobstructed rejoin. No false path through a spire. |
| V10 | Inspect Vault ticks 1, 120, 121, 180 and 181. Pause mid-launch. Repeat near ceiling. | Motion changes through 180. Last 60 ticks announce expiry. Pausing spends no ticks. Normal ceiling impact still applies. |
| V11 | Miss twice, follow the chevron through a pass and compare with it disabled. | Guide appears after two misses and clears on success. For identical input all physical, scoring and ghost-time outputs agree. |
| V12 | Cross at normalized error 0.7 on both closing rings, then at 0.60 and 1.00 on the last. | The 0.7 path earns +10 only on the penultimate target. The last ring accepts 0.60 for bonus and 1.00 as an ordinary pass. |
| V13 | Crash on either side of the previous distance mark and just short of finish. Switch identity. | Honest distance and contact reason. No false 100%, no invented prior best and no residual of a different trial. |
| V14 | Retry after crash, finish and pause with held keys, a second touch or a pending sound promise. | One action creates exactly one clean attempt. Same seed, checkpoint and equipment. Meet the latency target below. |
| V15 | Complete all six cells of a tier, replay, reload and repeat with storage unavailable. | Six unique stamps with one special variant per complete tier. No duplicates or score advantage. Honest visit-only copy on failure. |
| V16 | Promote a best, tie, improve time, lose, evict, corrupt, hide and forget the trace. Include roll wraparound and a late finish. | Correct comparison and sign, smooth angle wrap, no collision or points. Invalid traces do not erase scores. Hide and forget have distinct outcomes. |
| V17 | Compare the exact two Coast traces from G2 through finish. Try the cut without G4, without a flag and without G5. | Measured 32-tick saving survives in unmodified Solo motion. Only the complete sequence replaces the G5 award. No duplicate or implied time bonus. |
| V18 | Mark the moments requiring input on each of 18 layouts. Inspect the interval after the cut. | Each has a readable approach, an ordinary recovery interval and a tighter finish. No optional action is forced during recovery. |
| V19 | Compare outward and return legs on each of three home seeds, then retry with no charge or expired Vault. | Same base geometry, clear preview, reachable high flag with the tool, no invalid credit without it. Both ordinary lines can finish. |
| V20 | Fly the same gust with Shelter, Vault and no action. Try a previously unplanned legal line. | The actual trajectory, roll eligibility and target intersections explain outcomes. No scripted success or renderer-only wind. |

## Boundary tests across mechanics

| Sequence or fault | Expected result |
| --- | --- |
| Miss + Secure in one tick | The old balance is lost. No transfer or positive cue. |
| Valid pass + Secure from zero | The new amount transfers once. A key held from an earlier empty tick cannot collect it. |
| Expiry + pass + Secure | Expire the old pot first. Transfer only the new ×1 value. |
| Roll completion + gate + Secure in one update | All three facts survive in order. Include the timing bonus once. Repainting cannot repeat audio or mutate the ledger. |
| Contact + would-be roll, flag or Secure | Crash wins. No same-tick award or eligible record. The terminal state is stable. |
| Final approach with and without Secure, then a late click | A fresh finish-tick edge counts. Otherwise pending moves to lost. No result-screen action rewrites the score. |
| Different frame partitions | Feed the same tick-stamped input tape through 30, 60 and 120 Hz frames and a jittered schedule with zero-step frames. Compare states at aligned ticks. Test the 0.1 s cap separately. |
| Tab hidden, help, focus loss or persisted page departure | Clear held actions and pending edges. Timers, wind effects, ghost and HUD remain frozen. No catch-up, stale sound or automatic restart. |
| Tour retry on leg 3, followed by Practice | Include earlier scores once. Never reroll picks, carry spent charge or publish a Practice result. |
| Same key, score 2,000 at 4,800 then 4,790 ticks, then 1,999 at 4,700 | Second run owns the best and the trace. The faster, lower score does not replace it. |
| Ghost crosses z at 12.4 s, player at 12.0 s | HUD says 0.4 s ahead. Reverse for behind. No delta when the recorded trace does not bracket the position. |
| Truncated or oversize ghost, bad version or decreasing z | Reject just the trace before playback. Campaign, valid stamps and best values still load. |
| Old save with full 80/80/100 lists, preferences toggled during a trial | No eviction of legacy entries. Selected seed, progress, valid unrelated records and newly changed preferences survive. |
| Quota, readback mismatch, denied access, malformed JSON or a newer schema | Respect the documented retry policy, leave unrelated keys untouched, keep play available and never claim an unverified write. |
| Dispose or navigate while a sound request is pending | Destroy once. No new frame, sound or write from the old attempt. |

## Candidate qualification

**Proposed targets, all unmeasured for the new mode.** Identify the exact source revision, rule and layout keys, browser, OS, physical hardware, resolution, device pixel ratio, power mode, input devices, steady setting, sound state and quality level. Compare like with like. Keep raw samples local to authorized testing. Separate emulation, device results, real listening and publication evidence.

- **Route matrix.** Six outdoor maps × three Solo levels × four paths gives 72 required path outcomes. Retain the additional near-hit Coast case. Compare all nine Tour/kit pairs on each of three routes. Add explicit normal, Vault and failed-tool home returns. Store the input tape, gate residuals, minimum clearances, timing and outcome per fixture in future evidence.
- **Viewports.** At minimum review 320 × 568, 390 × 844, 844 × 390 and 1440 × 900. On a keyboard browser and an available physical touch device, cover Start → Roll → Secure → pause → help → resume → fail → Retry → finish → exit. Exercise native focus and a steering finger held through a second press. Review clipped labels and reduced motion. Record any missing device.
- **Timing.** For each authorized target record 20 warm retries divided between crashes and finishes. Measure activation to the first presented controllable frame and verify the next steering input affects the aircraft. Target p95 below 1,000 ms without a page reload. Report median, p95 and worst, including failures.
- **Presentation cost.** Compare the same Coast flight and dense Canyon approach with and without the overlay, collecting at least three flights per condition after warm-up. Record frame intervals, render CPU time, stalls over 50 ms, live buffer counts and long-session growth. Aim at 60 Hz with p95 frame interval ≤20 ms on a designated 60 Hz reference and ≤2 ms added p95 render CPU. For constrained devices document a deliberate 30 Hz fallback with p95 ≤36 ms. Never describe a CPU measurement as GPU time.
- **Degradation.** Drop decorative particles, ghost detail and ghost drawing before touching navigation, clock visibility or controls. Keep the existing pixel limits. Confirm a 20-retry loop returns to one active attempt, one retained best trace at most and one new recording. No ghost allocation in free flight. Check save bytes and release of abandoned buffers.
- **Sound and accessibility.** Listen with sound enabled by a user gesture and repeat muted. Distinguish a pass, completed roll, Secure, loss and finish. Verify no cue is essential by sound alone. Check focus order, descriptive names, static cues, high contrast, readable scoring under motion and explicit exit from every stop.

## Evidence for each future change

Record the changed inputs, exact commit and runtime, V IDs, expected and observed values, failed attempts, raw evidence paths, reviewer, open limitations and rollback switch under the repository's existing results hierarchy. Use focused source checks for the changed boundary and `git diff --check`. Carry closed unchanged evidence. The proposal grants no new CI budget, browser gameplay run or deployment. Record a publication claim only after an authorized release has been verified independently.
