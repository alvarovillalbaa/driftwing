# Canvas implementation notes

[Visual brief](README.md) · [Flight contract](../../flight-contract.md) · [Product contract](../../spec.md) · [Comparison cases](checks.md)

This is a proposed design for [the current Canvas renderer](../../../public/src/renderer.js). Keep `createRenderer(canvas)`, `resize`, `render` and `destroy`. Start with private helpers in that module. Extract a pure native module only if reuse or measurement warrants it. When extracting, update the exact module allowlist in [scripts/check.mjs](../../../scripts/check.mjs) and any affected fixtures. The reviewed base has six JS modules.

## 1. Ownership and frame order

| Owner | Read or provide | Constraint |
| --- | --- | --- |
| [flight.js](../../../public/src/flight.js) | `getCourse`, `terrainHeight`, `getWorld`, `sampleWind`, state, event outcomes and contacts | No visual inputs to the stepper. Keep generator, roll eligibility, 3 m clearance, gate tests, progression, score and save identities intact. |
| [game.js](../../../public/src/game.js) | Existing mode, camera preference, preview, lifecycle and the eventual attempt identity | Pass options down. Never mutate the course or inject visual randomness into gameplay. No new storage or user-facing controls for experiments. |
| `renderer.js` | Camera basis, world geometry, surface colours, bounded temporary shapes and caches | Use one camera and one lighting description per frame. Effects remain disposable. No new animation loop, network, textures, pixel reads or engine. |
| Future #5 consumers | Immutable ordered events for the current update, plus continuous state | Preserve `lastEvent` compatibility. Use real event positions and outcomes. Visual and audio consumers each deduplicate by attempt and sequence. |

Derive these private values once per frame from existing arguments and preset constants.

```js
light = { toSun, direct, skyFill, horizon, intensity, hazeGain }
detail = { shoreBands, glintLimit, puffLimit, clusterLimit, shadowSamples }
view = { camera, light, detail, simTime, subdued, preview }
```

- **Backdrop.** Paint sky, projected sun, distant strips, then cloud layers. If the light shaft trial survives, draw it here, behind all playable objects.
- **Receivers.** Paint sea and its clipped marks first, then opaque terrain, using the existing camera-space clipping. Apply material, light, local shade and atmosphere once per face. Place a projected shadow or contact patch in the same pass as its receiver so later foreground faces can hide it.
- **Flight space.** Keep landmark, obstacle, ring and thermal geometry in world space. Audit mixed near/far overlaps before changing draw order. A farther ring must never erase a nearer rock. Keep the ring aperture empty. When a triangle straddles the ring plane and a wrong overlap is visible, split the offending primitive at the plane or clip the hidden segment. Avoid relying on centre depth alone. Clip to `NEAR = 7` and `FAR = 4200` before dividing. Preserve the existing `getWorld` window including its internal 4,000 m limit.
- **Guidance.** The current target's exterior ticks, label, boundary warnings and HUD can remain visible over scenery. Keep warnings distinct from the physical gate and do not fill in a blocked opening. Keep lift and wind marks subordinate to ring edges. The glider remains the foreground reference. Never darken controls, text or the plane with a late shadow pass.

On [the reviewed main revision](https://github.com/alvarovillalbaa/driftwing/commit/78e4171e27410ed782869915856a8687ac0f0018), Solo is a [simulation contract](../../flight-contract.md#coast-solo-trial). [PR #22 at 1dbb321](https://github.com/alvarovillalbaa/driftwing/blob/1dbb3216a4c3eec3aa8675cb5ebffc7f840a9883/public/src/renderer.js) adds `attempt`, `guide` and interleaving for its pennant, gates and rocks. Recheck the target before editing. If present, keep that interface, tie order (rock covers a coplanar flag), retry resets, closing targets and Secure UI. Reuse its attempt key. If absent, keep the ordinary course and free path independent and leave Solo UI evidence pending. No duplicate gate-history or flag system.

## 2. A sun that stays in the world

Today `sky` places its glow in screen space, `terrain` has its own direction, `spires` shades by side index and `plane` uses fixed fills. Replace these inputs together. Cache by biome colours and preset, including the preset in `paletteKey`. Keep `course.colors` untouched. The following numbers are initial art settings, subject to paired review.

| Preset | Direction toward sun in (right, up, forward), before normalization | Key tint / sky fill | Direct weight | Haze gain |
| --- | --- | --- | ---: | ---: |
| Daylight | (−0.48, 0.78, 0.62) | `#FFF1CF` / `#B9D9E7` | 0.42 | 0.90 |
| Low sun | (−0.40, 0.24, 1.00) | `#FFD09B` / `#94B8D4` | 0.52 | 1.00 |
| Overcast | (0.25, 0.82, 0.54) | `#F4F2E9` / `#C3D0DD` | 0.14 | 1.12 |

Normalize `L` once. For the disk use `d = dot(L, forward)`. For `d > 0.01` project to `(cx + focal × dot(L, right)/d, cy − focal × dot(L, up)/d)`. Omit an off-view disk and suppress it under overcast. Keep the light direction even when the sun is outside the viewport. The canvas already rolls around the projection centre. A unit direction passed as an ordinary world point would be translated and near-clipped.

For each opaque face use an outward unit normal `N`, `k = intensity × max(0, dot(N,L))`. Start with the base colour modulated by a soft sky fill, blend toward its sunlit version by `k`, then apply contact and distance shading. Normalize RGB to 0–1 for multiplication and clamp at output. Keep the existing map palette visible. Check cap normals, mirrored wing winding, both sides of the wings and the yaw/pitch/roll including `trickAngle`. A screen-space left/right test fails when inverted.

**Aircraft and scale.** Keep the ±12 m wing tips and existing nose/tail envelope. Give fuselage and wing roots shallow facets. Add a narrow bevel inside the leading edge and one inset canopy facet. For an eye vector `V` from facet to camera, use `R = 2 dot(N,V) N − V`. Blend the reflected ground and sky by `clamp(0.5 + 0.5 R.y, 0, 1)`. On front-facing glass only, allow a single small glint driven by `max(0, dot(R,L))^12`. Cap its area at 10% of the projected glass. When the canopy is under 6 CSS px across, retain a simple dark shape. Keep wing tips distinct on edge. For #7, use opposite small aileron deflections from bank and tail deflection from pitch, clamped to ±5°, disabled in subdued motion. Preserve actual attitude and roll. Never expand the glider or spire to match a decorative highlight.

**Cast and contact shade.** Move the ellipse currently drawn in `plane` into the receiver pass. For the centre ray `P − tL`, bracket the first height crossing with at most eight evenly spaced samples out to `min(P.y / L.y, 500 m)`, then refine four times against `terrainHeight`. Skip on a grazing light, no bracket, offscreen result or unsupported receiver. For flat sea solve `t = P.y / L.y` and verify the resulting point is still water. Clip a small wing-shaped patch to the receiver, using the receiver's own plane for its corners. Soften and fade with altitude. Fade out by 125 m above ground. Never drag a shadow behind the camera back onto the screen. A low forward sun can send it behind the aircraft even at launch. At tower or spire feet, use a low-opacity crescent anchored at the real base and radius. Skip across unsupported slopes. Keep the swept clearance margin invisible.

## 3. Atmosphere, scale and stability

1. Replace the independent fades in `terrain`, `distantCoast`, `spires` (including the caps) and `landmarks`. Use camera depth `d` and world height `y`. Start with `u = smoothstep(150, 3000, d)` and `valley = 1 − smoothstep(0, 260, y)`. Mix toward the local horizon by `clamp(gain × (0.76u + 0.12u × valley), 0, 0.90)`. Here `smoothstep` is cubic interpolation on a clamped 0–1 interval. For the first 600 m cap hazard haze at 0.08. Keep the current target and aircraft out of this blend.
2. **Check the first overlap separately.** At about 570 m the haze alone is deliberately weak. Keep a dark 1–1.5 CSS px outer backing around the current ring under its amber stroke. Clip that backing with the ring. Adjust the rock's face values before adding stronger fog. A nearby hazard must still look solid.
3. Derive sparse ground clusters from a stable integer hash of map, seed, absolute cell coordinates and a feature tag. Use a second, coarser scale to leave gaps. Never key placement to a loop row, camera position, frame count or quality tier. Draw substantial decorative shapes only outside `bounds.halfWidth` with radius and setback included. Use colour variation inside. Keep existing tower positions and 12-sided spire footprints.
4. Use absolute cloud cell IDs across the current 1,100 m row shifts. Tie one low-detail terrain shade patch to the same visible cloud centre projected along `−L`. Shade receivers once. Cull behind-camera puffs and suppress tiny details below 2 CSS px with a short fade. Make reduced tiers stable subsets. The optional cloud fringe needs backlighting. A Cloudline beam needs a real gap and cannot cross a target. Both are stylized approximations.

## 4. Water with a testable boundary

[`terrainHeight`](../../../public/src/flight.js) returns zero on Coast and Emerald Isles through `x = 55 m`. Beyond that point its smooth ramp multiplies a term bounded below by `9 − 4 − 3 = 2`. It supplies **no seabed depth**. The other four maps have positive terrain. Keep the two-map guard. Put any shared shore constant next to the generator only as a behaviour-preserving extraction with equivalence checks. A renderer-local constant with boundary tests suffices for a first comparison.

- The current 140 m grid can span the whole transition in one cell. `terrain` skips triangles by mean height while `ocean` checks a stroke's centre. Those two predicates can disagree. Insert a shared `x = 55` vertex on each affected row, add `85, 115, 145` for ramp detail when justified, and deduplicate existing grid coordinates. Sample all heights with the same function. Drop only wholly wet triangles on these maps. Keep the dry path intact. At most four inserted columns raise the 30 × 32 × 2 candidate count from 1,920 to 2,160.
- Use projected quads at sea level for `25–45` and `45–55 m`, darker on the seaward side. Fade the foam toward the horizon. For each stroke intersect the full segment with `x ≤ 55`, including the parallel and fully dry cases. Confirm both endpoints against terrain. Apply near/far clipping, then let opaque land cover the mark. Match shared edges at row boundaries.
- Place glints on an absolute lattice. Reuse a bounded set of water wind samples at the correct `(x, 0, z, time, mode)`. Orient short wave crests across the horizontal wind and advect phase along it, using a fixed calm orientation at negligible speed. Use the same light and camera to weight a broken reflection near the reflected ray. Suppress unsupported crests, reduce glare near the current ring, and remove glint on overcast. Preserve quiet areas. Shallows and foam convey **distance to shore** only.
- For #11 use the full `sampleWind(course,x,y,z,state.time,state.mode)` at each displayed field anchor, including free mode. Do not copy the pilot's local vector to every distant cue. Keep a clear distinction between lateral streaks, rising thermal marks from the queried fields and moving surface highlights. Verify position and sign on both sides of a thermal.

## 5. Motion and effects

Use `state.time` and the existing preview time. A preference change must work mid-flight. For new discretionary motion use `subdued = steadyCamera || motionPreference.matches`, with the system preference read in `game.js`. Respect the user's saved choice and never write an OS change to storage. Suppress preview drift, camera shake, speed zoom, trails, moving shafts and animated decoration when subdued. Keep the real bank, roll, wind direction, lift and gate feedback visible. Do not add a persistence key.

- In #12 compare ordinary tracking with an exponential follow factor `1 − exp(−dt / 0.16)` on look-ahead only. Use simulation deltas. Test 30/60/120 Hz with identical target steps. Keep the eye, focal length and route unchanged for the first lighting comparison. Only then try speed marks outside the central 60% of the view, scaled by airspeed, never by turn rate. No screen blur.
- For the trail trial sample two wingtip positions on active roll ticks, capped at 12 points per tip and 0.20 s lifetime. If no tick history is available, skip missing samples. Never synthesize a success from a trail. Remove trails on impact. For a confirmed success, #13 can briefly brighten the cleared ring once. Never infer a pass from `gateIndex` or trust `lastEvent` for simultaneous outcomes. The Solo ledger is specific to Solo.
- For #5 give each attempt a fresh identity, including same-level retries. Emit the ordered events from all ticks in one update. Respect contact before completion and the actual sequence of roll, gate, settlement and terminal outcomes. A repeated render consumes nothing. Keep independent cursors for effects and audio. No unbounded log.
- Freeze on pause, blur and hide. On resume reset only timing deltas, with no hidden-time catch-up. Snap history on new run, course/mode switch, rewind or disposal. Handle menu preview separately. Freeze the final picture and stop continuous effects on result. Retain the existing eligible finish sound. Page restoration stays paused. Clear cached artwork, paths and transient samples on terminal `destroy`, even if called twice.
