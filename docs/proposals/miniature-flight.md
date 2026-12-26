# Driftwing in miniature · Ten maps

**Proposal · 26 December 2026 · Planning only.** Add **ten individually selectable miniature maps** alongside the six outdoor maps. Every miniature gets a seeded course, endless “Just fly”, saved-level replay and the shared level 1–50 progression. The complete menu has **16 maps**. The first prototype is Workbench. All ten belong to the delivery scope.

A 24 mm glider turns everyday objects into flying decisions. On a desk, dive through a mug handle. In a railway diorama, drop under a stone viaduct. Over a scale model of Cartagena’s harbour, bank against the breeze to squeeze between two masts. Each route offers an escape that costs one ring and breaks the streak.

## The ten maps

The numbers are stable menu positions. Each code in backticks identifies a separate map in `MAPS`. Seeds vary the approach and scenery within that map. Each row specifies what the pilot should recognize even with the HUD hidden, what changes in the air and how to recover.

| Map | Scale, light and air | Scoring line and escape |
| --- | --- | --- |
| 07 · **Workbench** `desk` | Morning light skims a ruled cutting mat. Paper specks rise under an architect’s lamp. | G4 · Push down through the enamel mug handle against the lift, or climb over the rails. Rejoin over a glider sketch. |
| 08 · **Glasshouse** `glasshouse` | Droplets magnify leaf veins. Pollen rises from sunlit terracotta between bamboo stakes. | G4 · Ride the warm column above a narrow plant shelf. Stay below its lip for the shaded path, then level out between pots. |
| 09 · **Grand Library** `library` | Gold type on leather spines towers over a reading table. A window draft pushes right past a warm reading lamp. | G5 · Cut left around a brass bookend before the draft carries you past the opening. Follow the wider right aisle to recover at a ribbon bookmark. |
| 10 · **Pinball Alley** `arcade` | A violet playfield, chrome posts and a strip of vents near the far end. Short tufts show the leftward drift. | G4 · Reverse the bank through alternating bumper gaps. Hold the outside left lane to skip the middle turn, then enter the return lane. |
| 11 · **Alpine Railway** `railway` | A model village sits in blue winter light. Tiny chimney plumes rise on the far side of the viaduct. | G5 · Dive under a stone span and use the lift on exit, or stay above the bridge. Follow the rails up to the station. |
| 12 · **Midnight Bakery** `bakery` | Flour prints mark a dark marble counter. A warm oven vent lifts flour beside copper pans. | G6 · Start low, climb over the cooling rack and pitch down promptly. The lower shelf opening leads back over the rolling pin. |
| 13 · **Concert Grand** `piano` | Ivory keys, red felt and reflected stage lights. A warm spotlight lifts dust beyond the music stand. | G3 · Make an early right cut through the stand supports or hold left along the keys. Ease into a long bank across the strings. |
| 14 · **Cartagena Harbour** `harbour` | Model sailboats sit on a printed nautical chart. Pennants reveal a strong left crosswind beside a lit miniature lighthouse. | G6 · Lead a right turn into a mast gap against the wind. Drift left down the outer channel and return at the breakwater. |
| 15 · **Clock Tower** `clock` | A huge clock dial silhouettes brass axles. Warm air from the mechanism carries fine dust through the frame. | G5 · Crest the frame and bank right through the fixed supports of the escapement. Pass the left axle instead and descend along the dial. |
| 16 · **Lunar Hangar** `moon` | Foil lander, painted stars and a model launch pad. A concealed vent lifts paper streamers. The glider stays in room air. | G4 · Climb past the gantry crossbar or stay below its service platform. Both lines descend into a long final glide over marked craters. |

**Shared production rule.** Use cylinders for shafts, masts, posts and tins, and boxes for shelves, bridge decks and supports. Keep train, escapement and key motion outside the flight volume. Air cues follow `sampleWind`. Scenery must never imply an opening or a wind field that the simulation does not provide. Each free-flight generator repeats the environment’s motifs in different arrangements with an open route across chunk boundaries.

## Twenty candidate flight paths

![Ten flight profiles. Each pair shows the scoring path and the one-ring detour against forward distance.](miniature-routes.svg)

The solid line passes all eight rings in each level-one study. The dashed line skips the highlighted ring and passes the next one. **These are calculations without solid objects.** They establish whether the current controls can reach the intended gates. The actual opening, impact, camera and difficulty still need playtesting.

## First prototype · Workbench

**Will someone who safely flew over the handle immediately replay the same course to try flying through it?** Use this encounter to tune the trade-off before building the other nine. The environments and tuning values are proposals. Merging this document leaves the game unchanged.

![Front elevation of the mug with the glider inside gate four. Two simulated paths through and above the handle return to gate five.](workbench-route.svg)

### What the pilot sees

At launch, the wing shadow skims the ruled lines of a cutting mat. A sharpened pencil stands several wingspans tall. Ahead, a warm patch of light lifts paper flecks and the airplane together. The mug carries Driftwing’s own wing mark. The fourth ring hangs **inside** its handle. The pilot has time to choose a line before entering the lift.

| First flight | Pilot decision | Feedback |
| --- | --- | --- |
| Launch to G2 · ruler and pencil tins | Bank gently across the printed ticks. Read the mug outline by G2. | Keep the first five seconds clear of solids on the intended line. The mat and moving shadow establish scale even with sound off. |
| G3 · pool of lamplight | Let the rising air carry the glider up, or pitch down against it. | Paper flecks rise only in the actual field. The next ring stays distinct from the opening. |
| G4 · enamel handle | Stay low for accuracy and streak points. Climb above the handle for a wider escape. | A clean high pass misses G4, breaks the streak and continues. A strike names the part hit and offers replay. No extra points for visiting the prop. |
| G5 to finish · drafting paper | Rejoin over a drawing of the glider. Try a roll in the clear stretch past G5. | The normal finish awards score and offers the same seed again. Pencil marks frame the finish, with open space beyond it. |

Keep forward flight, banking, pitch, gusts, rolls and scoring across the ten maps. Save racing with other pilots for the [competition phase](#competition-after-the-solo-flight-works).

### Scale and coordinates

Use the existing simulation coordinates (right `x`, up `y`, forward `z`). For all ten maps, **one game unit reads as one millimetre**. The current wing spans 24 units, the Workbench mug stands 140 tall and the reference run covers 1,775. This gives a 24 mm glider and a 1.775 m table run. Keep the integrator and velocities in their existing units. Apply the miniature conversion only to presentation.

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

### Reference inputs for all ten maps

These hand-set profiles are reproducible design fixtures. Each uses the Workbench start, bounds, gate spacing, radius, phase, forward wind, gusts and thermal size above. The thermal sits at `x=0`. The table varies its forward position and strength, the background crosswind and the eight gate centres. Values use simulation units. For the detour, replace the three specified targets on **one axis only** at the previous, chosen and next gate, leaving the gate positions unchanged. Use vertical speed caps 7 for the direct pilot and 14 for the detour pilot on every map.

| ID | Gate x · G1–G8 | Gate y · G1–G8 | Wind x | Lift z / strength | Detour targets |
| --- | --- | --- | ---: | --- | --- |
| `desk` | `-12 -10 0 0 0 10 18 0` | `88 90 90 68 100 94 104 108` | 1.2 | 730 / 4 | y G3–5 · `105 148 100` |
| `glasshouse` | `10 20 10 0 -12 -15 -5 10` | `80 88 109 137 111 85 80 86` | -1 | 780 / 6 | y G3–5 · `91 64 100` |
| `library` | `8 26 34 10 -24 8 31 42` | `90 93 105 117 116 117 126 133` | 2 | 510 / 3 | x G4–6 · `22 48 20` |
| `arcade` | `0 -30 -16 20 -14 19 -12 8` | `90 88 86 88 86 88 86 90` | -1.6 | 1320 / 3 | x G3–5 · `-22 -49 -20` |
| `railway` | `12 29 25 12 0 -10 -15 6` | `110 138 122 89 61 83 115 128` | 0.7 | 1170 / 5 | y G4–6 · `106 137 102` |
| `bakery` | `-20 -30 -23 -10 0 7 5 -12` | `72 56 70 95 118 144 111 86` | -0.8 | 1140 / 7 | y G5–7 · `100 70 112` |
| `piano` | `-28 -12 20 -12 -36 -48 -36 -16` | `85 78 78 90 104 115 108 90` | -0.5 | 900 / 3 | x G2–4 · `-24 -52 -20` |
| `harbour` | `8 12 -16 -36 -6 32 6 -14` | `100 91 78 69 76 88 105 97` | -2.6 | 490 / 3 | x G5–7 · `-20 -42 -6` |
| `clock` | `-10 -21 -32 -18 14 -14 -30 -44` | `100 115 130 148 130 110 93 80` | 2.2 | 585 / 4 | x G4–6 · `-25 -56 -22` |
| `moon` | `-10 -15 -10 0 16 30 18 -8` | `90 115 134 157 126 100 80 61` | 1.4 | 630 / 6 | y G3–5 · `115 81 106` |

All 20 calculated lines finished in **38.16–39.07 seconds** (rounded to hundredths). In the initial Bakery and Clock Tower layouts the detour also missed the following gate. Lowering the Bakery return and moving the Clock Tower return left removed those second misses in the revised studies. Use the same one-miss recovery check when placing solid obstacles and scaling difficulty.

## How it fits the game

The [product brief](../spec.md), [flight contract](../flight-contract.md) and [repository rules](../../AGENTS.md) still govern the outdoor game. The existing [release evidence](../results/2026/11-15/generated-v1/result.md) covers the earlier six-map edition. All work below is pending.

### World generation and contact

- In [flight.js](../../public/src/flight.js), append the ten lowercase IDs to `MAPS` in the order above. Accept the existing `v2-<map>-<seed>-<level>` format, including `v2-desk-42-1` and `v2-moon-42-1`. Order affects phase and preview seeds. Keep all six earlier indices, generator outputs and cache behavior. Freeze the generator at release and version incompatible future changes.
- Dispatch all ten entries from `generateCourse` to one miniature generator. Each map supplies a gate profile, choice gate, turn axis, prop shapes, wind and lift settings, visual palette and free-flight motifs. Keep a flat physical floor aligned with `terrainHeight`. Generate gates first, then attach the landmark, field and recovery lane relative to the selected gate. For example, anchor the mug to G4 and the lamp to its approach. Give decoration a separate random stream so changing a texture cannot move a hazard.
- Keep the 8–16 gate progression, 48–70 launch speed, shrinking 25–15 ring radii, stronger gusts and rising density. Make space for at least 24 meaningful level-one solids, mainly outside the two lanes. Reserve the approach, scoring and escape paths, next-ring recovery, roll stretch and finish run-out. Check the full swept corridor across each prop’s depth. Cap placement attempts and use a known clear arrangement on rejection. If later levels compress a climb or bank too much, lengthen the approach or reduce adjacent offsets before adding density.
- Keep one immutable list of physical shapes with stable IDs, visual kinds and a parent ID for each compound prop. Reuse cylinder sweeps for the body, tins and pencils. Add axis-aligned box bounds for the handle, decks and beams. In `getWorld`, intersect queries with each shape’s full depth, including edge overlaps. Never fill the handle hole with a single enclosing hitbox.
- For boxes, intersect segment entry/exit intervals on all three axes, including parallel travel and starting inside. Compare earliest contact across boxes and cylinders. Start with 13 units of plane-centre padding for miniature props to cover the wing through a roll. The level-one Workbench ring retains 6 units of margin at its plane. Preserve outdoor clearance of 3. Check grazing cases against visible edges, including corners and the full approach. Trim position, time and lift to impact before awarding a roll or ring on that step. Keep misses distinct from crashes.
- Use `sampleWind` and the existing thermal falloff for each local lift source. Compare identical inputs with and without lift. In free flight, generate adjacent sections of the selected environment from seed and chunk index with a clear path at each seam. Use the bounded `getWorld(..., 'free')` query for **both** motion and rendering. Keep increasing challenge, no end wall, no course gates and no progression. Ensure overlapping queries return each prop once, including objects spanning chunks.

### Camera, materials and sound

- In [renderer.js](../../public/src/renderer.js), keep Canvas 2D and the current projection. For all miniatures, replace outdoor scenery and spire passes with the selected backdrop, play surface, contact shadows and queried prop shapes. Draw the same physical extents used by collision. Keep nonphysical objects flat on the surface or beyond flight bounds. Use original procedural geometry throughout.
- For Workbench use warm side light, a muted green mat, ivory paper, dark teal enamel and a bright wing against the handle. Show scale through repeated ticks, wood grain, shadow movement and near/far parallax. Keep the aircraft, next ring and solid edges readable before adding flecks, reflections or texture. Use shape and contrast as well as color. Keep the lamp’s source outside the playable volume.
- Test approach, passage and exit separately. The camera sits 88 units behind the plane and 31 above. It can still be behind the mug, a shelf or a bridge after the aircraft passes. Clip faces at the near plane, draw the aperture as real negative space, and distinguish an occluded ring from a clear route with an outlined direction marker. If passed geometry blocks the chase view, fade only the intervening faces behind the plane. Never suppress an approaching obstacle. Check preview, steady camera, banking, rolling, pause and restart.
- Reuse [audio.js](../../public/src/audio.js) for wind and scoring. Try a short ceramic impact cue only if distinct contacts are reliable. Trigger it once from the actual impact. Preserve opt-in, mute and pause behavior. All navigation must work in silence.

### Menu, controls and saved levels

- [game.js](../../public/src/game.js) already builds options from `MAPS`. Group them under **Outdoors (6)** and **Miniatures (10)** in the [menu grid](../../public/styles.css). Keep buttons labelled 01–16 using `String(index + 1).padStart(2, '0')`. Retain the selected group on replay or reload. Browsing groups only changes the visible choices. Calling `selectCourse` would create and save a new seed.
- Show a small preview and one manoeuvre hint on selection. Preserve keyboard focus, touch targets, scrolling and both launch actions at 320 and 390 CSS pixels. Adjust the [intro and guide](../../public/index.html), descriptions, warnings and results to name the correct environment and contact object.
- Build saved-level labels from `parseLevel` and map metadata. Calling `getCourse` for up to 80 historical entries can evict layouts from the 64-entry cache. Generate full geometry only for the selected run and the required previews. Check cold menu load and rapid switching with all 16 maps.
- Use mm for miniature height, clearance and next-ring distance, mm/s for speed and wind, and metres for total miniature travel (game distance divided by 1,000). Format the rising-air label, roll guidance and launch description consistently. Keep changes local to presentation and preserve outdoor units. Retain the stick plus concurrent Roll touch, keyboard input, reduced motion and synchronous pause on blur or hide with held inputs cleared.
- Reuse [records.js](../../public/src/records.js), `driftwing.v1` and the existing 80 levels, 80 completions and 100 record limits. Keep the limits shared across all 16 maps. Replaying a level regenerates its layout. A finish requires every gate evaluated, including misses. Rank by score then lower elapsed time. Only the first retained completion advances progress, capped at 50. Crashes and free flight cannot earn course records. Keep exact write readback and visit-only play when storage fails.

## Delivery order and acceptance

Stack the implementation on a feature branch until the complete catalogue passes release checks. Registering a map immediately adds a menu button, so a partially populated registry would expose unfinished scenes. The [source check](../../scripts/check.mjs) currently expects five runtime modules. If extracting a data module for the ten map definitions, update that check and the module-loading fixtures in the same change.

| Step | Depends on | Deliverable and exit test | Developer days |
| --- | --- | --- | ---: |
| 1 · Workbench prototype | — | Prove both routes with controls, lamp lift, solid mug, restart and visible scale cues. Capture body, post and rail hits and run the playtest below. | 2–4 |
| 2 · Shared generation | 1 | Finish Workbench. Build the map definitions, shared shape queries, camera handling, bounded course and endless generators, wind and replay. Verify solid clearance on both routes. | 4–7 |
| 3 · First set | 2 | Glasshouse and Grand Library. Prove a raised shelf, a lateral bypass and the ability to add environments without a new integrator. Three miniature maps complete. | 3–6 |
| 4 · Second set | 3 | Pinball Alley, Alpine Railway and Midnight Bakery. Test S-turns, bridge occlusion, lift and fast altitude recovery. Six miniature maps complete. | 5–9 |
| 5 · Final set | 4 | Concert Grand, Cartagena Harbour, Clock Tower and Lunar Hangar. Verify the early choice, crosswind, simultaneous bank and descent, and long glide. Ten miniature maps complete. | 6–12 |
| 6 · Menu and integration | 2 for design, 5 for acceptance | Integrate all 16 choices, descriptions, units, replay and both modes. Update README and both contracts. Check outdoor presentation after switching maps. | 2–4 |
| 7 · Release | 5 and 6 | Verify all ten against the matrix below, review performance and record the exact static release when authorized. Hold exposure if a map, save or narrow control fails. | 3–6 |

**Planning estimate.** Allow **25–48 focused developer days** for one person working sequentially, assuming reusable box/cylinder geometry, procedural Canvas art and no moving colliders. This replaces the earlier Workbench-only estimate. It excludes recruitment, approval delays and multiplayer. Re-estimate after the first three environments using their actual production and testing time.

**Done for each map.** One named menu option, a distinct silhouette at launch, a readable signature manoeuvre, a viable escape, a seeded finish, an endless route, a replayable saved ID and both keyboard and touch evidence. A different palette or seed of an existing map does not count towards ten.

**Playtest before polishing.** Give five first-time pilots two minutes each, with both touch and keyboard represented. Show the start without explaining the scale. Ask what they are flying over, then let them choose a route. As a directional target, four should recognize a miniature plane on a desk within five seconds and three should voluntarily retry G4. Record first route, failure point and replay choice manually. Count how many pilots who cleared the high route try the handle next. If recognition fails, move the ruler and pencil closer. If impacts feel unfair, inspect camera footage and widen or reposition the opening. If nobody chooses the handle, try a clearer streak cue. Repeat the small test before commissioning more art.

### Verification checklist

- [ ] **Mechanics.** Assert the exact 16 preview IDs in [flight tests](../../tests/flight.test.js) and replace the six-button expectation in the [game VM](../../tests/game-audio.test.js) with two groups containing 6 and 10 unique choices. Keep the original six in order. Verify group browsing does not generate a level or change storage. Compare seeded outdoor geometry and wind with the pinned baseline for any touched generator paths. Check all ten miniature previews with the gentle pilot.
- [ ] **Generation.** Run **10 maps × 2 seeds (13, 42) × 4 levels (1, 12, 25, 50) = 80 new identities**. Test both lines per identity for 160 future course trials. The direct pilot must clear every ring. The bypass must miss only the indicated ring, recover at the next and finish. Check all ten free-flight generators across seams, cache eviction, canonical IDs, difficulty and replay after mixed outdoor/miniature history. Keep prior checks.
- [ ] **Contact.** Test centre pass, outer bypass, a near miss, each solid face, parallel motion, a corner, two simultaneous contacts and fast traversal. Check earliest impact, frozen terminal state and no interrupted-roll award. Test the 1.05 s roll, 200-unit rearm and +250 once in open space. Compare each field on/off with identical controls.
- [ ] **Device and lifecycle.** For each miniature test a real earned finish, same-seed retry, reload, replay without a second advance, level 50, crash, free flight, corrupt/blocked storage and unrelated data preservation. Exercise keyboard, 320/390 px touch, concurrent Roll, interruption, steady camera, guide, sound off and back to the menu. Separate VM, browser, physical-device and listening observations.
- [ ] **Presentation and cost.** Capture the same seed, input, viewport, pixel ratio, hardware and browser before/after polish. Measure frame intervals and render time separately on the mug exit, a dense level and five minutes of free flight. Aim for 60 Hz with p95 frame interval ≤18 ms on the chosen desktop and ≤34 ms on the reduced-detail touch target. Report actuals and cache sizes. Cull flecks, grain and reflections first. Never drop collision, gate or wind cues.
- [ ] **Release.** Follow repository execution limits. Use focused changed-input checks and `git diff --check`. Carry closed evidence for unchanged cases. New browser work needs approval under the repository rules. Keep previous CI allowances closed. Record source, browser, audio, measured hardware and deployment evidence separately under `docs/results/`. If necessary, disable launches for the affected map while retaining the ID parser and stored entries. A blind downgrade could strip miniature IDs on the next save.

### Relationship to the visual roadmap

Coordinate with [#1](https://github.com/alvarovillalbaa/driftwing/issues/1). Reuse its brief and baseline (#2–3), depth work (#4), lighting and geometry (#6–8), wind and camera (#11–12), event and audio decisions (#5, #13–14) and performance work (#15) as they land. Check for overlapping changes to `renderer.js` before each merge. The outdoor atmosphere, water and six-map release (#9, #10, #16) retain their own acceptance. The optional [WebGL study](https://github.com/alvarovillalbaa/driftwing/issues/17) is independent.

## Competition after the solo flight works

1. **Same course, different pilots.** Let players copy a canonical course code and compare results manually. Parse it strictly with `parseLevel` before lookup. Use a separate practice session that bypasses `rememberLevel`, `keepRecord` and Next challenge on every entry, retry and exit. A shared level-50 code must never advance a new campaign. Results are informal. A saved level contains no input replay.
2. **Private heats for 2–8.** If players request live competition, propose a separate service and hosting decision. Today the game ships static files with a [same-origin connection policy](../../vercel.json). The future host assigns a shared version, miniature map ID, seed, level and countdown, validates sequenced controls against shared rules, and ranks finishers by score then time. Render other planes as non-contact silhouettes with limited opacity near each map’s choice gate. Keep a paused or disconnected pilot unranked after a defined grace interval. A late join waits for the next heat. Offer a same-seed rematch.
3. **Larger rooms.** Trial 16, then 32 pilots only after testing clock drift, packet loss, reconnects, duplicate finishes, bandwidth and visibility on touch devices. Hide distant pilots before reducing route clarity. Keep solo play available offline from the loaded page and independent of room availability.
