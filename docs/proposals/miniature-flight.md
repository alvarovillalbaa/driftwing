# Driftwing in miniature · Workbench

**Proposal · 26 December 2026 · Planning only.** Add a seventh generated map to Driftwing. Fly a model glider across a sunlit workbench, catch rising air under a desk lamp and decide whether to dive through the handle of an enamel mug to keep a streak.

**Will someone who safely flew over the handle immediately replay the same course to try flying through it?** Test that choice before investing in more rooms. Workbench, the mug and the tuning values below are proposals. Merging this document leaves the game unchanged.

![Front elevation of the mug with the glider inside gate four. Two simulated paths through and above the handle return to gate five.](workbench-route.svg)

## What the pilot sees

At launch, the wing shadow skims the ruled lines of a cutting mat. A sharpened pencil stands several wingspans tall. Ahead, a warm patch of light lifts paper flecks and the airplane together. The mug carries Driftwing’s own wing mark. The fourth ring hangs **inside** its handle. The pilot has time to choose a line before entering the lift.

| First flight | Pilot decision | Feedback |
| --- | --- | --- |
| Launch to G2 · ruler and pencil tins | Bank gently across the printed ticks. Read the mug outline by G2. | Keep the first five seconds clear of solids on the intended line. The mat and moving shadow establish scale even with sound off. |
| G3 · pool of lamplight | Let the rising air carry the glider up, or pitch down against it. | Paper flecks rise only in the actual field. The next ring stays distinct from the opening. |
| G4 · enamel handle | Stay low for accuracy and streak points. Climb above the handle for a wider escape. | A clean high pass misses G4, breaks the streak and continues. A strike names the part hit and offers replay. No extra points for visiting the prop. |
| G5 to finish · drafting paper | Rejoin over a drawing of the glider. Try a roll in the clear stretch past G5. | The normal finish awards score and offers the same seed again. Pencil marks frame the finish, with open space beyond it. |

Keep forward flight, banking, pitch, gusts, rolls and scoring. Start with **one** miniature environment, a scored course and “Just fly”. Leave the six outdoor maps selectable. Save racing with other pilots for the [competition phase](#competition-after-the-solo-flight-works).

## A buildable first flight

Use the existing simulation coordinates (right `x`, up `y`, forward `z`). For art direction, **one game unit reads as one millimetre** on the workbench. The current wing spans 24 units, the mug stands 140 tall and the level-one run covers 1,775. This gives a 24 mm glider and a 1.775 m table run. Keep the integrator and velocities in their existing units. Apply the miniature conversion only to presentation.

### Reference layout for the first prototype

This hand-set fixture isolates the risky section. Once it works, make the same encounter reproducible within a seeded course. It has no published level ID.

| Parameter | Level-one starting values |
| --- | --- |
| Start and limits | `(0,90,0)`, speed 48, floor 0, half-width 240, ceiling 240, limit 120 s |
| Gate centres in order | `x = [-12,-10,0,0,0,10,18,0]`, `y = [88,90,90,68,100,94,104,108]` |
| Gate spacing | `z = 250 + 205 * i` for zero-based `i`, radius 25. G4 sits at 865. Finish 90 past G8. |
| Air | Phase 0, background wind `{x:1.2, z:-0.5, gust:2}`. One lamp thermal at `(x=0,z=730)`, radius 110, strength 4, base 0, top 240. |
| Mug body | Upright cylinder centred at `(x=-96,z=865)`, radius 52, base 0, height 140. Keep the interior closed to flight. |
| Handle | Three solid boxes spanning `z=859…871`. Rails span `x=-52…54` at `y=14…24` and `112…122`. The outer post spans `x=44…54, y=14…122`. |
| Open space | At G4 the aperture is `x=-44…44, y=24…112`. A centred radius-25 ring leaves 19 units to the nearest edge, or 7 after allowing for a level half-wing. The bypass goes above the rails near `x=0`. |

**Planning check.** An isolated Node 24.24.0 calculation used the [current integrator](../../public/src/flight.js) at [`c99fd5b`](https://github.com/alvarovillalbaa/driftwing/commit/c99fd5b3202048d2d59817043fc14fc06a33bfe9) with this layout, **no solids** and no rolls. The diagram overlays the proposed handle on those paths. It establishes a useful pitch range. Collision clearance, real inputs, camera visibility and enjoyment still need testing.

| Line | Pilot target | Height near G4 | G5 height | Finish |
| --- | --- | ---: | ---: | --- |
| Through | Aim at ring centres | 67.7 | 91.9 | 8/8 in 38.3 s |
| Over | Aim at heights 105 at G3 and 148 at G4, then return to ring centres | 147.9 | 107.4 | 7/8 in 38.5 s |

To reproduce the estimate, initialize the flight from the listed start and its sampled wind. Use the controls from the [generated-level pilot](../../tests/unit/generated-levels.test.js) at 60 Hz with two `integrate` steps at 120 Hz per input. Use its vertical target-speed cap of 7 for the low line and 14 for the high line, keeping its pitch limit. Sample height on the first step crossing each gate. Both paths use the same lift. Replace this estimate with runs through public `createFlight` and `stepFlight` against actual geometry before judging the course playable.

## How it fits the game

The [product brief](../spec.md), [flight contract](../flight-contract.md) and [repository rules](../../AGENTS.md) still govern the outdoor game. The existing [release evidence](../results/2026/11-15/generated-v1/result.md) covers the earlier six-map edition. All work below is pending.

### World generation and contact

- In [flight.js](../../public/src/flight.js), append `desk` to `MAPS` with display name **Workbench**. Order affects phase and preview seeds. Keep all six earlier indices, generator outputs and cache behavior. Use `v2-desk-42-1` as an example canonical ID once implemented. Freeze the generator at release and version incompatible future changes.
- Branch inside `generateCourse` for Workbench. Set `terrainHeight` to the same flat surface the renderer draws. Generate the gate line first, then place the mug relative to G4 and the lamp field relative to its approach. Keep their order, aperture and high exit clear. Seed the remaining bends, gusts, pencil positions and desk details independently so changing a printed texture cannot move a hazard.
- Keep the 8–16 gate progression, 48–70 launch speed, shrinking 25–15 ring radii, stronger gusts and rising density. Make space for at least 24 meaningful level-one solids, mainly pencil shafts and tins outside the lanes. Reserve both paths across G2–G5, the roll stretch and the finish run-out. Check the full swept corridor across each prop’s depth. Cap placement attempts and use a known clear arrangement on rejection. If later levels compress the climb too much, lengthen the approach or flatten adjacent height changes before adding density.
- Keep one immutable list of physical shapes with stable IDs, visual kinds and a shared mug ID. Reuse cylinder sweeps for the body, tins and pencils. Add axis-aligned box bounds for the handle. In `getWorld`, intersect queries with each shape’s full depth, including edge overlaps. Never fill the handle hole with a single enclosing hitbox.
- For boxes, intersect segment entry/exit intervals on all three axes, including parallel travel and starting inside. Compare earliest contact across boxes and cylinders. Start with 13 units of plane-centre padding for desk props to cover the wing through a roll. The level-one ring retains 6 units of margin at its plane. Preserve outdoor clearance of 3. Check grazing cases against visible edges, including corners and the full approach. Trim position, time and lift to impact before awarding a roll or ring on that step. Keep misses distinct from crashes.
- Use `sampleWind` and the existing thermal falloff for the lamp. Verify the same controls gain height with the lamp on. In free flight, generate adjoining stretches of workbench from seed and chunk index with a clear path at each seam. Use the bounded `getWorld(..., 'free')` query for **both** motion and rendering. Keep increasing challenge, no end wall, no course gates and no progression. Ensure overlapping queries return each prop once, including objects spanning chunks.

### Camera, materials and sound

- In [renderer.js](../../public/src/renderer.js), keep Canvas 2D and the current projection. For `desk`, replace the sky, distant coast, clouds, ocean, terrain and spire passes with a room backdrop, mat, contact shadows and the queried desk shapes. Draw the same physical extents used by collision. Keep nonphysical objects flat on the surface or beyond flight bounds. Use original procedural geometry throughout.
- Use warm side light, a muted green mat, ivory paper, dark teal enamel and a bright wing against the handle. Show scale through repeated ticks, wood grain, shadow movement and near/far parallax. Keep the aircraft, next ring and solid edges readable before adding flecks, reflections or texture. Use shape and contrast as well as color. Keep the lamp’s source outside the playable volume.
- Test approach, passage and exit separately. The camera sits 88 units behind the plane and 31 above. It can still be behind the mug when the aircraft has passed. Clip faces at the near plane, draw the aperture as real negative space, and distinguish an occluded ring from a clear route with an outlined direction marker. If passed geometry blocks the chase view, fade only the intervening faces behind the plane. Never suppress an approaching obstacle. Check preview, steady camera, banking, rolling, pause and restart.
- Reuse [audio.js](../../public/src/audio.js) for wind and scoring. Try a short ceramic impact cue only if distinct contacts are reliable. Trigger it once from the actual impact. Preserve opt-in, mute and pause behavior. All navigation must work in silence.

### Menu, controls and saved levels

- [game.js](../../public/src/game.js) already builds options from `MAPS`. Make the seventh choice easy to see in the three-column [menu grid](../../public/styles.css), for example with a full-width Workbench row. Preserve focus order and room to scroll to both launch actions at 320 and 390 CSS pixels. Adjust the [intro and guide](../../public/index.html), descriptions, warnings and results so a pencil hit never reports a rock spire.
- Use mm for Workbench height, clearance and next-ring distance, mm/s for speed and wind, and metres for total desk travel (game distance divided by 1,000). Format the rising-air label, roll guidance and launch description consistently. Keep changes local to presentation and preserve outdoor units. Retain the stick plus concurrent Roll touch, keyboard input, reduced motion and synchronous pause on blur or hide with held inputs cleared.
- Reuse [records.js](../../public/src/records.js), `driftwing.v1` and the existing 80 levels, 80 completions and 100 record limits. Replaying a level regenerates its layout. A finish requires every gate evaluated, including misses. Rank by score then lower elapsed time. Only the first retained completion advances progress, capped at 50. Crashes and free flight cannot earn course records. Keep exact write readback and visit-only play when storage fails.

## Delivery order and acceptance

Each row is a proposed implementation PR. Stack the work on a feature branch until the release checks pass. Registering a map immediately adds a menu button, so merging step 2 alone would expose an unfinished scene. The [source check](../../scripts/check.mjs) expects exactly five runtime modules. Start within those files, or change the guard deliberately alongside any justified split.

| Step | Depends on | Deliverable and exit test |
| --- | --- | --- |
| 1 · Prove the choice | — | Build the reference flight with a marked ruler, simple mug and pencil silhouettes, rings, lamp lift, collision and a restart. Demonstrate both lines with controls, plus body, post and rail hits. Record approach and exit views. Run the playtest below before expanding. |
| 2 · Generate the map | 1 | Seed course and free-flight layouts, add identity and replay coverage. Both lines must remain viable over the test matrix. Keep one readable recovery route if a ring is missed. |
| 3 · Finish the scene | 1 for art, 2 for integration | Complete the room, lighting, depth, camera, cues and optional sound. Review dense and sparse seeds with decoration reduced and enabled. Require identical flight results. |
| 4 · Expose Workbench | 2 and 3 | Integrate the seventh menu choice, help, HUD, saves and both modes. Update the product and flight contracts and README to describe the actual behavior. Confirm switching back to outdoor flight restores its presentation and units. |
| 5 · Qualify and release | 4 | Capture changed-case evidence, review the performance budget and verify the exact static release when authorized. Hold exposure if the aperture, saves or narrow controls fail. |

**Initial effort estimate.** Budget 2–4 focused developer days for the first decision, then 2–4 for generation, 3–5 for presentation, 1–2 for integration and 1–3 for qualification. That is 9–18 days in sequence for one developer, excluding recruitment, approval delays and multiplayer. Re-estimate after step 1 if Canvas occlusion or the two flight paths need redesign.

**Playtest before polishing.** Give five first-time pilots two minutes each, with both touch and keyboard represented. Show the start without explaining the scale. Ask what they are flying over, then let them choose a route. As a directional target, four should recognize a miniature plane on a desk within five seconds and three should voluntarily retry G4. Record first route, failure point and replay choice manually. Count how many pilots who cleared the high route try the handle next. If recognition fails, move the ruler and pencil closer. If impacts feel unfair, inspect camera footage and widen or reposition the opening. If nobody chooses the handle, try a clearer streak cue. Repeat the small test before commissioning more art.

### Verification checklist

- [ ] **Mechanics.** Extend the exact preview list in [flight tests](../../tests/flight.test.js) and the six-button expectation in the [game VM](../../tests/game-audio.test.js). Keep the original six in order. Compare seeded outdoor geometry and wind with the pinned baseline for any touched generator paths. Check the desk preview with the gentle pilot.
- [ ] **Generation.** Add desk cases for seeds 13 and 42 at levels 1, 12, 25 and 50. Require all rings reachable, a high pass that can finish and a clear rejoin. Test different seeds, cache eviction, canonical IDs, the clear opening, density growth and overlapping free-flight chunks well past the finish. Preserve prior checks.
- [ ] **Contact.** Test centre pass, outer bypass, a near miss, each solid face, parallel motion, a corner, two simultaneous contacts and fast traversal. Check earliest impact, frozen terminal state and no interrupted-roll award. Test the 1.05 s roll, 200-unit rearm and +250 once in open space. Compare lamp on/off with identical controls.
- [ ] **Device and lifecycle.** Test a real earned finish, same-seed retry, reload, replay without a second advance, level 50, crash, free flight, corrupt/blocked storage and unrelated data preservation. Exercise keyboard, 320/390 px touch, concurrent Roll, interruption, steady camera, guide, sound off and back to the menu. Separate VM, browser, physical-device and listening observations.
- [ ] **Presentation and cost.** Capture the same seed, input, viewport, pixel ratio, hardware and browser before/after polish. Measure frame intervals and render time separately on the mug exit, a dense level and five minutes of free flight. Aim for 60 Hz with p95 frame interval ≤18 ms on the chosen desktop and ≤34 ms on the reduced-detail touch target. Report actuals and cache sizes. Cull flecks, grain and reflections first. Never drop collision, gate or wind cues.
- [ ] **Release.** Follow repository execution limits. Use focused changed-input checks and `git diff --check`. Carry closed evidence for unchanged cases. New browser work needs approval under the repository rules. Keep previous CI allowances closed. Record source, browser, audio, measured hardware and deployment evidence separately under `docs/results/`. If necessary, disable new desk launches while retaining the ID parser and stored entries. A blind downgrade could strip desk IDs on the next save.

### Relationship to the visual roadmap

Coordinate with [#1](https://github.com/alvarovillalbaa/driftwing/issues/1). Reuse its brief and baseline (#2–3), depth work (#4), lighting and geometry (#6–8), wind and camera (#11–12), event and audio decisions (#5, #13–14) and performance work (#15) as they land. Check for overlapping changes to `renderer.js` before each merge. The outdoor atmosphere, water and six-map release (#9, #10, #16) retain their own acceptance. The optional [WebGL study](https://github.com/alvarovillalbaa/driftwing/issues/17) is independent.

## Competition after the solo flight works

1. **Same course, different pilots.** Let players copy a canonical course code and compare results manually. Parse it strictly with `parseLevel` before lookup. Use a separate practice session that bypasses `rememberLevel`, `keepRecord` and Next challenge on every entry, retry and exit. A shared level-50 code must never advance a new campaign. Results are informal. A saved level contains no input replay.
2. **Private heats for 2–8.** If players request live competition, propose a separate service and hosting decision. Today the game ships static files with a [same-origin connection policy](../../vercel.json). The future host assigns a version, seed, level and countdown, validates sequenced controls against shared rules, and ranks finishers by score then time. Render other planes as non-contact silhouettes with limited opacity near G4. Keep a paused or disconnected pilot unranked after a defined grace interval. A late join waits for the next heat. Offer a same-seed rematch.
3. **Larger rooms.** Trial 16, then 32 pilots only after testing clock drift, packet loss, reconnects, duplicate finishes, bandwidth and visibility on touch devices. Hide distant pilots before reducing route clarity. Keep solo play available offline from the loaded page and independent of room availability.

For a second environment, test a **greenhouse potting bench**. A sun-warmed terracotta pot supplies lift and a watering-can handle offers a familiar decision. Reuse the same shape and wind contracts. Proceed only if pilots recognize the scale and want another route.
