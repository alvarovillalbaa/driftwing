# Coast · Light and depth in flight

**Implementation proposal · 30 December 2026** · [Source baseline 78e4171](https://github.com/alvarovillalbaa/driftwing/commit/78e4171e27410ed782869915856a8687ac0f0018) · [Visual roadmap #1](https://github.com/alvarovillalbaa/driftwing/issues/1)

**Start with the approach to gate one.** On `v2-coast-94-1` a distant spire appears inside the first ring. The player needs to see that the ring comes first, bank through it and still have time to pick a line past the rock. Use one sun, a crisp ring edge and lighter distant rock faces to make that decision easier. Add surface detail only where it helps the pilot judge speed, height or scale.

![Annotated Coast sight lines. Gate one and a spire 233.54 m farther down the course line up in the launch view.](coast.svg)

[Projection study](coast.svg) · [Renderer decisions](renderer.md) · [Comparison procedure](checks.md) · [Six input sequences](scenarios.json) · [Baseline check](verify-baseline.mjs)

The study uses the chase camera at launch, steady mode, 960 × 540 CSS px. G1 at `z = 250` projects to `x ≈ 460`. The axis of `spire-3-1` at `z ≈ 483.54` projects to `x ≈ 456–457`. The picture simplifies facets, omits some objects and proposes lighting. It is an original diagram. An in-game comparison still needs to establish how pilots read the overlap.

## What to take from the twenty examples

Each number opens the corresponding card in [@cryptowluha's gallery](https://x.com/cryptowluha/status/2138267182588911958?s=20). The choices below adapt the techniques to an outdoor glider. The game keeps its own procedural art. No reference image, sample prompt or third-party game asset enters the build.

**First** means the Coast demonstration. **Next** extends a successful demonstration. **Trial** means a separate comparison with a reason to remove the effect. **Skip** keeps it out of this release. Numbers in the right column refer to the existing roadmap.

| Card | Decision | What changes for the pilot | Work |
| --- | --- | --- | --- |
| [01](https://x.com/cryptowluha/status/2138267182588911958/photo/1) Wet surfaces | First | Break the low sun into short, uneven glints on water. Leave dry cliffs matte. Reject a continuous stripe that resembles a route. | #10 |
| [02](https://x.com/cryptowluha/status/2138267182588911958/photo/2) Ground detail | Next | Cluster two or three muted grass or rock shapes beyond the boundary. Keep open patches so passing them conveys speed. | #8 |
| [03](https://x.com/cryptowluha/status/2138267182588911958/photo/3) Shallows | First | Shift from dark sea through two turquoise bands into a thin broken foam edge. Follow the actual shore on both coastal maps. | #10 |
| [04](https://x.com/cryptowluha/status/2138267182588911958/photo/4) Eye reflection | First | Transfer the single point of light to the dark canopy. Move it with bank. Hide it when the canopy turns away. | #7 |
| [05](https://x.com/cryptowluha/status/2138267182588911958/photo/5) Aerial perspective | First | Fade distant walls and caps toward the local horizon together. Keep the first threatening rock distinct. | #4, #9 |
| [06](https://x.com/cryptowluha/status/2138267182588911958/photo/6) Low light | First | Let sunlight graze one edge of the spires. Keep sky, glint and cast shadow in agreement through a turn. | #6 |
| [07](https://x.com/cryptowluha/status/2138267182588911958/photo/7) Transmission | Trial | Warm only a backlit cloud fringe. Keep the glider opaque. Drop the fringe if it reads as lift. | #9, #11 |
| [08](https://x.com/cryptowluha/status/2138267182588911958/photo/8) Wear | Next | Put one dull strip at a wing root or seam. Drop it below the projected size threshold. Preserve a clean outer silhouette. | #7 |
| [09](https://x.com/cryptowluha/status/2138267182588911958/photo/9) Environmental reflection | First | Reflect a broad sky-to-sea value change in glass and trim. A bank should reveal which surface faces up. | #6, #7 |
| [10](https://x.com/cryptowluha/status/2138267182588911958/photo/10) Local glow | Trial | Use a single soft falloff around the existing shore beacon when visible. Remove if confused with a ring, thermal or flag. | #8, #13 |
| [11](https://x.com/cryptowluha/status/2138267182588911958/photo/11) Relative size | First | Retain the 23 m beacon tower and the 24 m wingspan as familiar measures beside taller rock columns. Keep the chase view. | #7, #8 |
| [12](https://x.com/cryptowluha/status/2138267182588911958/photo/12) Colour contrast | First | Warm the lit facet and cool the shadow. Preserve the amber target and its dark backing against both. | #2, #6 |
| [13](https://x.com/cryptowluha/status/2138267182588911958/photo/13) Light shafts | Trial | In Cloudline only, try one fading wedge tied to a gap in the cloud layer. Remove if it looks like a climb lane. | #9, #11 |
| [14](https://x.com/cryptowluha/status/2138267182588911958/photo/14) Contact shade | First | Ground a tower or rock with soft shade at its foot. Put a small occlusion patch under the canopy. No dark rim around every object. | #6–8 |
| [15](https://x.com/cryptowluha/status/2138267182588911958/photo/15) Selective focus | Skip | The pilot reads several distances at once. Keep the whole approach sharp, including preview and steady mode. | #12 |
| [16](https://x.com/cryptowluha/status/2138267182588911958/photo/16) Traces | Trial | Translate a temporary track into two short wingtip trails during a real roll. No terrain marks, implied water contact or reward before completion. | #5, #13 |
| [17](https://x.com/cryptowluha/status/2138267182588911958/photo/17) Repetition | Next | Vary spacing, size and tone in stable world cells. Test the same patch before and after a moving grid boundary. | #8–10 |
| [18](https://x.com/cryptowluha/status/2138267182588911958/photo/18) Interior illusion | Skip | The distant lighthouse seldom covers enough pixels for a room. Revisit only for a separately approved close-up setting. | #8 |
| [19](https://x.com/cryptowluha/status/2138267182588911958/photo/19) Speed | Next | Use peripheral parallax and shorter or longer surface marks at actual airspeed. Keep steering targets sharp. Disable extra streaks in steady mode. | #11, #12 |
| [20](https://x.com/cryptowluha/status/2138267182588911958/photo/20) Edge glints | First | Catch the sun on a thin leading-edge facet and a rock cap inside their current envelopes. Keep collision contours fixed. | #6–8 |

## A different read for each landscape

The preset names and material treatments are proposals. Start with the existing `MAPS` colours. Keep daylight on Coast as the control and compare low sun on the same input. Choose defaults only after the [checks](checks.md). Every map must remain navigable in all three presets.

| Map | Starting light | Shape and scale cue | What should stay quiet |
| --- | --- | --- | --- |
| Coast · `coast` | Low sun | Pale bluff, sand ribbon, tall narrow rocks and redrawn beacon bands against blue water | Glint near G1 and the G4–G5 fork |
| High Ridge · `ridge` | Daylight | Dark overlapping ridge planes, cool valley and sparse outlying conifers | Valley fog around the first rock |
| Cloudline · `cloudline` | Overcast | Long horizontal cloud shelves with gaps and a corresponding patch of shade below | Vertical shapes reserved for actual lift |
| Red Canyon · `canyon` | Low sun | Ochre strata on the walls, violet shaded faces and short clustered scree beyond the bounds | Thin repeated stripes at high speed |
| Emerald Isles · `islands` | Daylight | Teal shallows, darker green clumps and short stretches of white foam | No invented islands or coastline changes |
| Afterglow · `aurora` | Overcast | Lavender distance, navy silhouettes and a warm narrow horizon | Bright drifting specks that could look like targets |

## Delivery order

These are proposed changes within the [existing issue stack](https://github.com/alvarovillalbaa/driftwing/issues/1). A slice can provide part of an issue's evidence. It leaves the remaining acceptance criteria open. Start each change from the then-current head and use the exact blockers in the issue. Keep one owner for overlapping edits to `renderer.js`.

| Change | Dependencies and scope | Evidence to advance |
| --- | --- | --- |
| 1 · Agree the view and capture the control | [#2](https://github.com/alvarovillalbaa/driftwing/issues/2) and [#3](https://github.com/alvarovillalbaa/driftwing/issues/3) in parallel. Freeze the brief, input manifest, viewport, motion mode and target hardware. | Store untreated Coast, dense and free-flight comparisons. List unavailable targets. Preserve the control for each later comparison. |
| 2 · Settle overlap and cost | [#4](https://github.com/alvarovillalbaa/driftwing/issues/4) and [#15](https://github.com/alvarovillalbaa/driftwing/issues/15) after #2 and #3. Probe nearer and farther spires, clipped wings, ground and rings. Start the decorative limits. | A known projection and real frames distinguish correct overlap from a reproduced defect. Repair only demonstrated cases. |
| 3 · One light across the scene | [#6](https://github.com/alvarovillalbaa/driftwing/issues/6) after #2 and #3. Work alongside change 2, integrating the shadow once receiver order is known. | Matched lit faces, banked glider, clipped near-water shadow, absent high-altitude shadow. No change to flight outputs. |
| 4 · Shape the glider and landscape | [#7](https://github.com/alvarovillalbaa/driftwing/issues/7), [#8](https://github.com/alvarovillalbaa/driftwing/issues/8) and [#9](https://github.com/alvarovillalbaa/driftwing/issues/9) after #4 and #6. Split aircraft, silhouettes and air into independently reviewable diffs. | At launch, on edge and inverted, the pilot can locate the aircraft, G1 and the far rock. Close hazards keep their visible limits. |
| 5 · Finish the Coast demonstration | [#10](https://github.com/alvarovillalbaa/driftwing/issues/10) after #6 and #9. Compare the sea bands alone, then foam and glints. Review Coast and Emerald Isles together. | In the low pass, no marks cross land. Keep the cheapest variant that passes the approach and timing checks. This is the first point to decide on wider rollout. |
| 6 · Extend the treatment | Apply the other four biome recipes and the **Next** rows. [#11](https://github.com/alvarovillalbaa/driftwing/issues/11) follows #2, #3, #4. [#12](https://github.com/alvarovillalbaa/driftwing/issues/12) follows #2 and #3. Compare optional effects one at a time. | Wind agrees with local samples. Newly added motion switches off cleanly. Record a retain or remove decision for each trial. |
| 7 · Integrate | [#16](https://github.com/alvarovillalbaa/driftwing/issues/16) after #7–15, including the independent cue and audio work. Retain the existing release criteria. | Six-biome checks, device limits, evidence for changed controls and audio, source identity and a rollback target. Publication is a separate action. |

[#5](https://github.com/alvarovillalbaa/driftwing/issues/5) can start after #2. It supplies ordered events to [#13](https://github.com/alvarovillalbaa/driftwing/issues/13) with #4 and to [#14](https://github.com/alvarovillalbaa/driftwing/issues/14) with #3. This plan adds no audio content. [#17](https://github.com/alvarovillalbaa/driftwing/issues/17) stays optional. The [miniature maps](../miniature-flight.md) have their own scale and lighting needs.

**First implementation task.** Run `node docs/proposals/coast-light-and-depth/verify-baseline.mjs` from the repository root. Pin the unmodified C0 and C583 frames from [the manifest](scenarios.json). Compare the C0 projected ring and rock centres against the diagram, then evaluate the shared light and distance tint with decoration off. If the route is harder to read, fix contrast and ordering before spending time on foam, trails or shafts.
