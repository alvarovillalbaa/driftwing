# Wind Trials · Implementation sequence

[Proposal](README.md) · [Flight rules](rules.md) · [Engineering](engineering.md) · [Verification](verification.md)

**Start with one decision on Coast.** Introduce the mode only when the pilot can see both lines, understand the score and retry reliably. Expand Solo next, then test whether the return journey in a Tour changes the way people fly.

W01–W13 are proposed work packages for future PRs. They are local labels, distinct from existing GitHub issues. Each estimate is in focused person-days for implementation, targeted tests and review. Use the ranges for sequencing. They exclude calendar delay, hardware access, unrelated visual roadmap work and the production of new miniature maps.

| Milestone | Work | Additional effort | Decision |
| --- | --- | ---: | --- |
| First playable | W01–W05 | 12–21 days | Is choosing a line and protecting points enjoyable and legible? |
| Solo | W06–W09 | 15–26 days | Do six biomes, local bests and replay work across inputs and viewports? |
| Tour and release | W10–W13 | 15–26 days | Does returning with a tool justify the added actions and complexity? |
| **Complete proposal** | **13 packages** | **42–73 days** | Re-estimate after the first paired playtest and the first high route. |

The most uncertain work is qualifying 18 different cuts and three high routes. Count rejected seeds and measured time per accepted layout in W04. Use that result to reforecast W09 and W12. When a cell fails, prefer a smaller explicit preview to an untested full catalogue.

## First playable

| ID | Depends on | Owner and effort | Change and reviewable exit |
| --- | --- | --- | --- |
| W01 | — | Gameplay + QA · 2–3 | Pin the reference branch, inventory launch and save paths, capture the control runs in [verification](verification.md#unchanged-game-controls) and the [Coast pair](coast-study.md). Define manifest validation and the first layout key. Reject invalid or noncanonical identities. |
| W02 | W01 | Simulation + browser shell · 3–5 | Introduce validated session descriptors and ordered per-tick facts. Route start, restart, replay, result, menu and storage through the correct mode. Demonstrate two events in a single frame, same-seed history reset and no campaign write from an aborted trial. |
| W03 | W02 | Simulation · 2–4 | Implement the isolated trial ledger, scaled deadline, Secure edges, forfeiture and once-only settlement. Supply pure tests for V02–V03 and the tick-order table. Identical ordinary inputs still produce the same scores. |
| W04 | W02 | Level design + Canvas · 3–5 | Author the Coast manifest, approach and recovery markers, pennant sweep, rejoin outcome and hazard warnings. Keep it possible to play the ordinary line. Output a single resolved route fact to W03. Demonstrate V01, V09 and V17 on the five traces. |
| W05 | W03, W04 | UI + QA · 2–4 | Connect an internal Coast entry, keyboard and touch Secure, debrief, distance marker and retry. Keep results in memory until W07. Run V13–V14 plus input and pause checks. Review the first pilot session before expanding. |

W03 and W04 can proceed in parallel once W02 specifies the inputs. Keep one integration owner for `flight.js`. Define the fork's output shape first, use a small fixture for ledger tests and make a single final edit to the integration loop. The prototype can use simple original line art and silent text cues while the visual issues remain open.

### Review session

Use the same seed and build. Recruit a small voluntary formative panel, proposed as six pilots including at least two steering by touch and two unfamiliar with Driftwing. Record anonymous task observations in a review note with consent. No in-game analytics or automatic recording.

1. Give only the on-screen briefing. Ask the pilot to finish and explain the two numbers on the HUD. Observe the first turn and the first attempt to secure.
2. On the next flight ask for a different line. Ask where the risk begins, how to recover and which action secured the bonus. Let the pilot stop freely.
3. Show a miss or crash and ask how far the pilot got. Watch whether Retry returns to the expected seed without coaching.
4. Ask what they would try next and why. Report the answers and confusion points alongside the counts. Avoid treating repeat sessions as the sole measure of quality.

**Proposed threshold.** At least five of six distinguish secured from pending, at least four identify both options before committing on their second try, and at least five can restart unaided. No blocked control, false score or unavoidable collision on a validated safe trace. These are decision thresholds for a small session, with no statistical claim. If a target fails, revise one cue, rule or control at a time and repeat the failed task. If the safer path is never chosen, retest the premium. If every pilot immediately secures at every gate, inspect the deadline and how much the next multiplier is worth.

## Solo

| ID | Depends on | Owner and effort | Change and reviewable exit |
| --- | --- | --- | --- |
| W06 | W05 | Flight feel + UI · 3–5 | Add timing notch, final precision marks, recovery guide, quiet intervals and bounded visual/audio cues. Review V04, V11, V12 and V18 with sound off and steady camera. Remove any cue that competes with the next ring. |
| W07 | W05 | Storage · 2–4 | Add the optional normalized subtree, independent eligibility, best distance, score/tie comparison, readback and quota recovery. Exercise old, corrupted, unavailable and future saves. A campaign preference change preserves the full Trials envelope. |
| W08 | W06, W07 | Replay + Canvas · 3–5 | Capture, validate and interpolate one local Solo ghost, show the signed time split, add hide and forget actions, qualify V16. Demonstrate the same flight outcome with playback enabled and disabled. |
| W09 | W06, W07 | Course design + art · 7–12 | Qualify the other 17 layouts in three batches. First all remaining L1 cells, then L25, then L50. Add navigation, accessible biome-specific warnings and original completion stamps. Deliver V15 and a per-cell report with each rejected design and corrected trace. |

**Solo release candidate** requires W08 and W09 together, the applicable checks in [verification](verification.md) and a declared supported catalogue. Default to the original game on entry. If the replay buffer alone misses its budget, disable replay display and capture together, keep the score and document the limitation. Never mark the ghost complete without playback evidence.

## Tour and release

| ID | Depends on | Owner and effort | Change and reviewable exit |
| --- | --- | --- | --- |
| W10 | W06, W07 | Systems + interface · 4–7 | Build the three-leg session, untimed choices, checkpointed retries, practice and aggregate comparison. Add the two sets of three predicates and explain combinations. Exercise V05–V07 on fixtures while W09 proceeds. |
| W11 | W10 | Physics + controls · 5–9 | Implement the one-fill thermal resource, Shelter, Vault, eligible high pennants and tool previews. Use V08, V10, V19 and V20. Require normal and tool-assisted traces and pause-safe controls before balancing. |
| W12 | W09, W11 | Level design + QA · 3–5 | Finalize Headland, Sandstone and Archipelago. Prove 27 pair opportunities, high-line re-entry and recovery, visit-only progression and Tour practice isolation. Repeat the pilot review for the choice and return leg. |
| W13 | W08, W12 | Integration + release · 3–5 | Review V01–V20, changed contracts and the combined device matrix. Rehearse feature disablement and rollback. Close only with exact source evidence and stated limitations. Record any later production verification separately. |

For a Tour playtest, show a hollow flag on departure without giving a verbal hint. Ask the returning pilot what changed, how they earned charge and which line to take. Require five of six to explain the two spends and four to deliberately attempt the high route or explain their alternative. If controls crowd out steering, prototype a preselected spend with one in-flight trigger and repeat the choice test. Keep Tour hidden until a usable layout and a verified high line exist.

## Relationship to open work

The current [visual roadmap #1](https://github.com/alvarovillalbaa/driftwing/issues/1) remains independently releasable. These are coordination points. No existing issue needs to be closed by this planning change.

| Existing work | Integration decision |
| --- | --- |
| [#2](https://github.com/alvarovillalbaa/driftwing/issues/2) visual brief and [#3](https://github.com/alvarovillalbaa/driftwing/issues/3) baseline | Add the Coast decision frame, steady view and 320 px pass to the comparison manifest. Reuse existing measurements only for matching inputs. |
| [#4](https://github.com/alvarovillalbaa/driftwing/issues/4) occlusion and [#5](https://github.com/alvarovillalbaa/driftwing/issues/5) ordered events | W02 supplies or reuses the event boundary. W04 and W08 use the same clipping rules. Coordinate an upstream prerequisite if unresolved. Trial scoring stays outside the presentation adapter. |
| [#6](https://github.com/alvarovillalbaa/driftwing/issues/6) light, [#7](https://github.com/alvarovillalbaa/driftwing/issues/7) plane, [#8](https://github.com/alvarovillalbaa/driftwing/issues/8) landmarks, [#9](https://github.com/alvarovillalbaa/driftwing/issues/9) atmosphere and [#10](https://github.com/alvarovillalbaa/driftwing/issues/10) water | W09 checks marker recognition against each treatment. Reuse the plane transform for the ghost. Never duplicate lighting, landscape or collision definitions. |
| [#11](https://github.com/alvarovillalbaa/driftwing/issues/11) wind and [#12](https://github.com/alvarovillalbaa/driftwing/issues/12) camera | W04, W06 and W11 share sampled wind and camera resets. Distinguish tool-modified response from true flow. |
| [#13](https://github.com/alvarovillalbaa/driftwing/issues/13) visual cues and [#14](https://github.com/alvarovillalbaa/driftwing/issues/14) sound | W06 presents the same committed facts to both. Keep a single voice budget and terminal sound policy. |
| [#15](https://github.com/alvarovillalbaa/driftwing/issues/15) performance and [#16](https://github.com/alvarovillalbaa/driftwing/issues/16) integration | W13 measures the added cost independently. Reuse the six-biome scenarios, report differences, and keep the original release checklist intact. |
| [#17](https://github.com/alvarovillalbaa/driftwing/issues/17) optional WebGL investigation | No dependency. Continue with the current Canvas projection. |
| [#18](https://github.com/alvarovillalbaa/driftwing/pull/18) miniature proposal | Share replay isolation and per-map units when implemented. Its ten environments and future private rooms stay on their own schedule. |

### Applying the rules to the ten miniature maps later

These are integration notes for the [existing proposal](../miniature-flight.md#the-ten-maps). A miniature adapter can attach the same prerequisite, marker and rejoin to a verified map. Its safer route may intentionally miss the choice ring. In that case the loss of streak and pending value is already a penalty. Preview Secure before the fork and retune the premium against that baseline. Do not copy the Coast reward blindly.

| Map | Candidate skill and recovery | Integration check |
| --- | --- | --- |
| Workbench | Hold down against the lamp, pass through the mug handle or climb over it | Verify rail impact ordering and G5 rejoin |
| Glasshouse | Ride the column above the shelf or use the shaded passage | Count charge only inside the actual lift field |
| Grand Library | Lead the draft around a bookend or take the wide aisle | Make the draft sign readable before the branch |
| Pinball Alley | Reverse bank between bumpers or coast outside | Keep neon separate from timing and danger shapes |
| Alpine Railway | Descend through the viaduct or stay above | Suppress ghost and cue geometry behind the deck |
| Midnight Bakery | Climb over the rack or take the lower opening | Check ceiling and tool warnings near the oven |
| Concert Grand | Cut through the stand or follow the keys | Use an independent cue for the return over the strings |
| Cartagena Harbour | Counter the crosswind at the masts or drift outside | Separate ambient pennants from the scoring flag |
| Clock Tower | Crest the frame or pass the outer axle | Keep decorative motion outside the scoring sweep |
| Lunar Hangar | Clear the gantry or use the lower route | Keep room-air physics and miniature units in the debrief |

A future expansion requires explicit new storage caps, stable map IDs, qualified layouts and new rules keys. No miniature records or motion traces should compete with outdoor runs. The solo recovery guide is not a multiplayer catch-up policy.

## Release and rollback

1. **Develop behind local configuration.** Keep entry, ghost capture/playback and Tours independently switchable. Defaults stay off until their own checks pass. Use the current static deployment model. Do not add a remote flag service.
2. **Integrate in small PRs.** Each change identifies W and V rows, affected boundaries, data migration, changed inputs, evidence and reversal. Update product and flight contracts as behavior lands. If work overlaps a pending implementation, stack only the dependency and retarget when it merges.
3. **Choose a candidate.** Freeze catalogue, scoring and codec versions. Record source SHA, asset list, applicable comparison runs and unresolved gaps. Hold on any campaign mutation, unreachable required line, false score, stuck control, invalid replay comparison or save corruption.
4. **Expose progressively.** Qualify the Coast preview, then Solo, then Tour. Any actual browser run, CI spend and production publication follows the then-current repository and user authorization. Keep historic receipts intact. A successful build alone cannot qualify gameplay.
5. **Recover safely.** If the issue is purely visual, remove the cue or ghost drawing first. If it affects timing, scores or saves, disable the affected mode, retain the tolerant parser and preserve legacy play. Quarantine the affected rules key. Reproduce the smallest failing trace, fix and version it, then requalify the changed paths. Verify the last known campaign selection, sound and best record after rollback.
6. **After an authorized release**, compare anonymously served static assets with the qualified revision, verify entry and rollback behavior, and document remaining limits in the existing results structure. Keep the feature account-free and omit production tracking.
