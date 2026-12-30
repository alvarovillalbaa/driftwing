# Comparing the same flight

[Brief and issue order](README.md) · [Renderer decisions](renderer.md) · [Input manifest](scenarios.json) · [Repository rules](../../../AGENTS.md)

## What is established

The six new paths in the manifest reached all **36 requested states** on the [reviewed source](https://github.com/alvarovillalbaa/driftwing/commit/78e4171e27410ed782869915856a8687ac0f0018) with Node 24.24.0. A separate local check recorded Canvas path commands for those states at three sizes plus the reference view. All 109 calls produced finite path coordinates and left the serialized input state unchanged. The projected G1 left/right midpoint was 459.98 CSS px and the top centre of `v2-coast-94-1-spire-3-1` was 456.25 CSS px horizontally. This checks the selected geometry in the diagram. A command recorder cannot establish pixel visibility, real performance, control feel or gameplay comprehension.

**Pending for implementation** are actual before/after images, real browser journeys, hardware timings and pilot observations. Use the existing approval and resource rules in [AGENTS.md](../../../AGENTS.md) for new game checks. Carry unchanged [closed evidence](../../results/2026/11-15/generated-v1/result.md) without repeating those suites. Keep this proposal outside `public/` and run no QA instrumentation on players.

## Reproducible inputs

`C583` means case C after 583 fixed steps. State zero precedes all inputs. Each interval is start-inclusive, end-exclusive in zero-based step indices. The sequences use one interval at a time and neutral controls elsewhere. All are new course or free-flight paths. No position, score, outcome or record is injected.

| Case | What the input produces at the baseline | What to compare |
| --- | --- | --- |
| C · Coast | C0 lines up G1 and the distant spire. C192 banks left. C583 is inverted at z 230.62 m. C646 has crossed G1 and completed one roll. Lift reaches 2.79 m/s at C960. | Crisp ring and distinct far rock, stable wing shading through inversion, readable lift and no premature success flash. |
| W · Emerald Isles | W600, W840, W1000 and W1200 descend from 50.20 to 17.46, 8.01 and 5.63 m over water. | Check band transitions and the point where a projected shadow can enter the bottom of the view. Rocks and foam remain anchored. |
| D · Red Canyon | Level 50. Right bank at D200, lift at D600, four gates resolved by D1312 and spire contact on D1313. | Dense facets, near clipping, unambiguous approach to impact, no phantom roll reward or stale trail. |
| R · High Ridge | Level 50 with no steering. R240 has leftward displacement. R720 has two resolved gates and lift. | Dark foreground against bright haze, wind direction and warning legibility. |
| H · Cloudline | H480 through H960 approach, enter and leave strong lift. H720 reads 2.90 m/s upward. | Identify the real thermal against the cloud shelf with the beam trial on and off. |
| A · Afterglow | In free flight, pitch up through step index 574, then coast to z 9,760.42 m at A16200. | No course targets or finish state. Watch chunk transitions, disappearing marks, cache bounds and disposal well beyond the course. |

### Check the input manifest

Run the [source check](verify-baseline.mjs) from the repository root with Node 24. No installation is needed.

```sh
node docs/proposals/coast-light-and-depth/verify-baseline.mjs
```

The check uses steady mode and a fresh Canvas recorder for each still. It compares the shore on both sides of the boundary, checks the gate segments and projected rock, and verifies the recorded outcomes. Expect `PASS · 36 flight states · 109 Canvas command checks`. Its 48-segment, 2.5 px ring selector and triangle-cap convention apply to the pinned control only. If a candidate changes those drawing primitives, compare equivalent projected anchors with a separate adapter. Preserve the original check for the control.

For the implementation harness, consume the whole sequence in order, even when storing a few selected frames. Preserve intervening render history for camera, gate and trail comparisons. Instantiate fresh state per run and renderer per target. Record simulation state and event batches before drawing, then compare them after drawing. Use the exact same tape on both revisions.

## Visual review

1. **Control.** Pin the actual baseline SHA and candidate SHA. Record browser and OS versions, hardware, CSS size, requested and effective DPR, motion preference, tier, preset, mode, input and frame. Reject a pair if any unintended condition differs. Use `reference` in the manifest for the C0 geometry check. Test on 1280 × 720, 390 × 844 and 320 × 568 as listed. Mark emulated targets explicitly.
2. **Isolate.** First compare unchanged vs light and distance alone. Then layer in aircraft, shore, decorations and each trial separately. Compare the same paused frames plus the moving approach. Start C and W with all three presets at normal and low detail. Extend to the other four cases at their proposed defaults and check the worst contrast preset on each before #16. Rerun any failed pairing after its specific fix.
3. **Judge.** In an unlabelled pair, ask the reviewer to indicate the next opening, the nearer obstacle and the direction of lift or drift before showing the overlay. On C0 ask whether the rock is before or beyond G1. On W ask which side is land. On D ask what caused the crash. Record wrong answers and hesitation per view. A new false safe route, obscured hazard or mistaken thermal blocks that treatment. A still alone cannot show whether it works in a bank.
4. **Protect the view.** For C0 with the original camera, match the horizontal anchors within 1 CSS px. Check the ring rim, at least two separated direction ticks and both tips of the level glider against the sky and terrain. Keep the centre unobstructed by decorative layers. Aim for 3:1 local contrast on either the stroke or backing against adjacent scenery at each visible cardinal point, measured offline on captures. Exclude true occlusions, record exceptions and inspect the moving image. Colour alone cannot distinguish a missed ring. Check label clearance, focus, HUD and touch hit areas at 320 px.
5. **Compatibility.** If the [playable Solo change](https://github.com/alvarovillalbaa/driftwing/pull/22) is present, use the existing [Coast steering definitions](../../../scripts/replay-coast.mjs) for new visual comparisons just before, during and after the G4–G5 fork. Check the flag next to the correct rock, obstructed and clear routes, closing marks, Roll and Secure while steering, and immediate retry. Preserve separate campaign and visit-only records. Carry the [simulation results](../../results/2026/12-30/coast-trials.md) on unchanged inputs. Do not report a Solo UI pass on a simulator-only build.

## Focused checks to add with the relevant change

| Boundary | Cases and pass condition |
| --- | --- |
| Lighting and projection | At constant light, yaw changes the disk position continuously. Behind-camera light gives no disk. Reversing light swaps visible lit faces. Glints stay inside the canopy through C552/C583. Invalid or clipped points never reach Canvas. |
| Receiver and fog | At `x = 54.99, 55, 55.01` on both wet maps compare the shore against the authoritative surface. Clip a stroke spanning the boundary in both directions. No wet polygons on dry maps. Check zero-length strokes and horizons. A hidden shadow cannot darken a foreground gate. Haze increases with distance at fixed height. |
| Determinism | Fix course, input and times. Compare full per-tick state, events, terrain samples, gate outcomes, terminal reason, progression and record writes with layers on, off and changing mid-run. Require equality on the same runtime. Check with frozen inputs and a Canvas spy. Same absolute decoration IDs survive crossing 90, 140, 240 and 1,100 m cell boundaries. |
| Motion and lifecycle | With identical synthetic target steps, camera error after one second differs by at most 1 CSS px between 30/60/120 Hz. Exercise pause, blur, hide, resume, menu, resize, retry of the same ID, course switch, page restoration and destroy twice. No catch-up, leaked input, duplicate event or retained trail. Change OS motion and steady preference mid-roll. |
| Guidance and feedback | Compare displayed wind arrows and lift against `sampleWind` at the marker, including free mode. Confirm a gate and roll ending in the same update both register once. Contact first suppresses reward. Repeated renders cannot replay cues or change audio. Preserve keyboard and touch, pause/restart and muted play. |
| Packaging | Run focused new Node checks under `tests/unit/` for the changed boundary and `node scripts/check.mjs` when runtime inputs change. Run `git diff --check`. Keep real browser, listening, device and publication observations separate in the receipt. |

## Frame cost and fallback

These **proposed limits** need measurement on the same device as the baseline. Keep the existing 2× DPR, 4,096 px dimension and 8 million pixel ceilings. Preserve the HUD resolution.

| Per frame or renderer | Normal | Low |
| --- | ---: | ---: |
| Shore bands / foam segments | 2 / 30 | 1 / 0 |
| Water glint strokes / shared wind samples for water | 96 / 8 | 24 / 2 |
| Cloud puffs / cloud shade patches | 80 / 6 | 24 / 0 |
| Decorative ground clusters / optional shafts | 36 / 1 | 8 / 0 |
| Ground ray height queries for glider shadow | 12 | 0, allow analytic flat water |
| Retained decoration cells / wingtip samples per side | 128 / 12 | 48 / 0 |

- Measure C, D and the sustained A path after a separate warm-up. For each target, alternate control and candidate three times where the authorized budget allows. Report sample count and per-run median, p95 and worst frame interval, time inside `render`, frames above 33.3 and 50 ms, retained cells, draw counts and peak canvas dimensions. Exclude hidden periods and log interruptions. Timing the render call measures CPU submission. GPU time needs its own evidence.
- At 60 Hz aim for a 16.7 ms cadence, median interval ≤17 ms, p95 ≤20 ms and p95 render work ≤8 ms. Investigate any repeatable rise in long frames. On a constrained target compare low detail before accepting a documented 30 Hz fallback (median ≤34 ms, p95 ≤40 ms). Retain raw numbers and report any missed budget. Never slow the fixed-step simulation to meet a visual target.
- Keep fixed tiers for comparison. Add automatic switching only after observing cost on real targets. For a 60 Hz target try two consecutive two-second windows over the p95 frame limit to step down, then five windows below 18 ms with p95 render below 6 ms to step back up. Require ten seconds between switches. Reset observation windows on hide, pause or resize. No change during a paused view. Keep the same ring, obstacle, field and hit geometry throughout.
- Remove shafts, glows and trails first, then thin clusters, foam, glints and puffs. Preserve shoreline, distance separation, essential wind cues and the target. On the A path count peak live entries and evictions per chunk. Bounds must hold after warm-up, during switches and after restart. Owned caches must be empty after disposal.

## Handoff and rollback

Put implementation evidence under `docs/results/<year>/<MM-DD>/`. Include source and parent, enabled layers, target matrix, inputs, paired capture links, raw frame logs, state comparisons, reviewer observations, failures and explicit gaps. Reuse earlier evidence only when its inputs match. A release record also needs the actual deployed revision, configuration and served-byte checks.

If visibility regresses, turn off the failing decorative layer in its preset and repeat the failing comparison. If a cue, collision expectation, stored record or deterministic result diverges, stop promotion and revert the responsible presentation change. Keep the last accepted renderer and configuration together. No data migration is needed. Use the prior verified deployment only under separate release authorization.
