# Wind Trials · Engineering and interaction contracts

[Proposal](README.md) · [Flight rules](rules.md) · [Work items](delivery.md) · [Verification](verification.md)

Baseline [7710b88](https://github.com/alvarovillalbaa/driftwing/commit/7710b88529a4fa1fc193d4384bfee0a6d6b6cbfa) · [Product contract](../../spec.md) · [Flight contract](../../flight-contract.md) · [Repository rules](../../../AGENTS.md)

This is a proposed change to the existing native JavaScript game. Names below describe future interfaces. Keep the physics, course and scoring decisions in the fixed-step simulation. Neither DOM callbacks nor rendering should decide whether a pilot earned a point.

## Ownership and change surface

| Current boundary | Change to make | Trap to test |
| --- | --- | --- |
| [flight.js](../../../public/src/flight.js) · `createFlight`, `integrate`, `stepFlight` | Reuse course generation, swept spire test and gate interpolation. Add an explicit trial constructor, rules state and per-substep output. | Unknown modes currently fall back to course. Passing a new string alone could create an ordinary record. |
| [game.js](../../../public/src/game.js) · `selectCourse`, `start`, `endFlight`, `menu` | Separate campaign selection from the active run. Route every menu, replay, restart, next and keyboard path through a validated descriptor. | Selection and launch currently call `rememberLevel`. The existing finish path calls `keepRecord` and offers Next. Neither belongs on a trial path. |
| [renderer.js](../../../public/src/renderer.js) · `render`, `plane`, `updateGateHistory` | Add projected pennants, precision marks and a read-only ghost pose. Share the camera and clipping. Reset per-attempt history explicitly. | Reusing the whole plane routine draws a second ground shadow. A same-seed retry may keep stale gate history. |
| [records.js](../../../public/src/records.js) · normalization, records and writes | Whitelist a bounded optional Trials subtree and isolate eligibility. Serialize only at appropriate transitions. | Every normalization reconstructs the save. An unrelated sound toggle can silently drop new fields. |
| [audio.js](../../../public/src/audio.js) | Consume committed cues via the existing enabled, active and generation guards. | A delayed resume from an old attempt must not unmute the next one. |
| [index.html](../../../public/index.html) and [styles.css](../../../public/styles.css) | Add mode entry, briefing, pending amount, Secure, tool controls, choice panel and debrief. Extend existing elements where semantics match. | Fine-pointer rules hide the whole touch group. New keyboard actions still need discoverable controls and visible focus. |
| [Static checks](../../../scripts/check.mjs), [package scripts](../../../package.json), [hosting](../../../vercel.json) | Start in the existing five modules. When extracting the catalogue, pure rules or ghost codec, replace the exact five-file check with an explicit expected list and update VM imports and asset checks in the same change. | Preserve source validation, static hosting and same-origin policy. No runtime network, dependency or service is required. |

## Immutable identity and lifecycle

Separate three concepts. The **screen** says what receives input. The **attempt** identifies the run whose delayed callbacks are still valid. The **comparison key** says which performances can compete.

```ts
type Spec =
  | { kind: 'course' | 'free', courseId: string }
  | { kind: 'solo', courseId: string, rules: number, layout: number }
  | { kind: 'tour' | 'practice', courseId: string, rules: number,
      layout: number, tourId: string, leg: 1 | 2 | 3, picks: string[] }
```

- Accept only canonical `parseLevel` identities present in the relevant manifest. Check that the generated `course.id` equals the requested ID. Reject a bad entry in the picker before `getCourse` can return its fallback. Never reorder `MAPS`, change its phase inputs or attach mutable state to cached courses.
- Identify Solo records by `[rules, layout, courseId]`. Identify a Tour by `[rules, tourId, ordered list of (layout, courseId)]`. Compare different legal choices within the same Tour, retaining the winning pair for explanation. Record no Tour leg as Solo. Practice and coaching visibility do not create new records.
- Separate a trial's underlying course motion from its entitlement to a campaign finish. Carry explicit `kind` on the authoritative run, use finite-course world queries for all trial legs, and require **both** ordinary session and ordinary flight at the campaign write boundary. Preserve the existing standalone course API for its callers.
- Increment an attempt generation on start, retry, leg transition, menu and disposal. Keep only the active attempt's event IDs, gesture queues, ghost recording, camera history and asynchronous sound work. A restored tab stays paused. A completed leg's immutable checkpoint contains the earlier totals, chosen equipment and descriptor for the next launch, never mutable flight state.

| Start state and input | New state | Required effects |
| --- | --- | --- |
| Menu → Wind Trials | Picker | Preserve selected campaign course, generated seed, preferences and focus return target. No new seed. |
| Picker → Solo / Tour / Practice | Briefing | Show hints, rules version if needed, best or “No finish yet”, ghost availability and controls. Practice shows the exact starting kit. |
| Briefing → Start | Flying | Validate, create new attempt, focus canvas, zero clock and ghost cursor, draw HUD before first moving frame. |
| Flying → pause, help, hide, blur or persisted page departure | Paused | Clear held actions and captures. Freeze simulation, remaining timers, ghost, cues and HUD in the same transition. |
| Paused → explicit Resume | Flying | Require a visible document and closed help. Rebase frame time, accept fresh input only. |
| Flying → crash / Solo finish / final Tour finish / Practice finish | Result | Settle once. Update only eligible records. Focus Retry. Practice and failed results explain their status. |
| Tour leg 1 or 2 → finish | Stop | Freeze score and stop all clocks. Offer the three choices. Commit a pick once, then show the next briefing. |
| Flying, paused or result → retry | Flying | Use the same descriptor and pre-leg checkpoint. Discard this leg's transient state. A completed Tour offers “Fly Tour again” from leg 1 separately. |
| Picker, pause, stop or result → menu | Menu | Drop transient Tour checkpoints and recording, return the original campaign preview and restore focus. |
| Non-persisted page departure / fatal renderer error | Disposed / error | Invalidate outstanding callbacks, release owned resources once and never write a synthetic result. |

## The simulation tick

Keep 120 Hz integration, the existing carried remainder and 0.1 s elapsed cap. A rendered frame can contain zero to twelve substeps. Input, scoring and traces must not depend on frame count. Use a monotone integer tick per leg. Partial collision time remains the current simulation time at first contact.

1. Consume action edges assigned to this tick, snapshot pre-step controls and raw wind, and expire any overdue chain. Resolve one spend against the opening charge. Determine effective wind and vertical target using the [tool table](rules.md#one-charge-two-flight-decisions).
2. Advance the same integrator. Apply existing swept spire, terrain, lateral and ceiling checks before success. On contact keep the interpolated terminal state, forfeit the pending balance, drop any unresolved claim and stop. No charge, roll, Secure, ghost promotion or gate award on that impact tick.
3. For a surviving tick, update the rolling sample window, charge progress and high-route eligibility. Resolve completed rolls. Process all target planes crossed in increasing z order. The catalogue forbids equal-z competing targets. Use the same interpolated position for the ordinary gate, closing mark and trial predicates. Consume each plane once.
4. Apply the queued Secure edge after any pass or miss. Evaluate finish before timeout, matching current flight precedence. A finish counts existing base bonuses once, discards unclaimed points and seals the result. A timeout ends as a failure. No terminal state accepts another tick.
5. Emit ordered facts, then sample the pose at the defined interval, including an exact finish pose. Decrement active tool time after all crossing checks so its last tick still qualifies. Return an immutable result to the UI. Retain the latest ordinary `lastEvent` for current callers.

Use a pure transition over previous state and accepted facts. A trial ledger contains `chain, expiresAt, pending, secured, lost, lastRollTick, lastEvaluatedGate, forkState, missedInRow, charge, activeTool, remainingTicks` and the small rolling lift window. Keep pending integer points bounded by the validated gate count. No save mutation during physics.

### Input and presentation boundary

- Queue one-shot Roll, Secure, Shelter and Vault edges independently of continuous bank/pitch. On a zero-step frame keep them until their assigned substep. Quantize arrival to the next eligible simulation boundary using the active frame's time origin. For dropped elapsed time, clamp to the next unprocessed tick. Never backdate an edge to a completed tick. Repeated keydown and compatibility clicks cannot spend twice.
- Keep an ordered batch for one simulation update with `attempt, sequence, tick, type, position, targetId, delta` and fields needed for truthful explanation. Extend the event work in [#5](https://github.com/alvarovillalbaa/driftwing/issues/5). Preserve all events within a frame, including a completed roll followed by a gate, Secure and finish. Assert a worst-case bound from the accepted manifest. Never truncate authoritative results to fit a UI budget.
- Give separate consumers the same batch. Rendering a frame twice cannot replay a transaction. Prioritize crash or finish over loss, then Secure, gate and ambient cues. Combine same-gate messages into one visible line. Keep the full calculation in the result breakdown. Suppress stale, lower-priority audio while preserving the existing completion cue.
- Read position, attitude, raw and effective wind, targets, timing marker, ghost and timers through a read-only presentation snapshot. Project the next ring and hazards before adding decoration. A direction indicator may sit at the screen edge. A physical marker behind a rock must not look flyable through it.
- Reuse the bounded `getWorld` query. The renderer asks from z − 100 to z + 4,200 while the query clamps its span to 4,000. Select cues from actual returned objects. Avoid independent scenery, unbounded searches or rescoring from draw coordinates.

## Interaction design

| Pilot intent | Keyboard | Touch and focus |
| --- | --- | --- |
| Steer and roll | Arrows / WASD, Space | Stick plus existing Roll. Keep the steering finger active during a second action. |
| Secure the displayed amount | B | Button shows “Secure +90”. Keep its position stable when empty. Explain why it is unavailable. |
| Spend thermal charge | Q for Shelter, E for Vault | Two labelled buttons on equipped legs only. Show “Fill in rising air”, then “Choose one”, then the spent state. |
| Retry exact leg | R in flight or result, existing restart in pause | One visible Retry action. Return focus to the canvas. No countdown, reload, reroll or forced animation. |
| Pause and return | P or Escape, then Resume | Keep toolbar reachable. Escape first closes an open dialog. No simulation while hidden. |
| Choose kit or leave | Tab, arrows where appropriate, Enter / Space | Three descriptive native buttons and a visible exit. No timed choice or default activation. |

On 320 × 568 and 390 × 844, reserve the lower left for steering, lower right for actions, top for gate and flight state. Test a two-column right-hand cluster with 48 × 48 CSS-pixel minimum targets and 8 px gaps. At 320 px a 104 px stick and 104 px minimum cluster plus 28 px margins leave 84 px for separation and extra label width. Measure actual text and hit regions. In short landscape, move secondary detail into pause before shrinking controls. Respect safe-area insets. Keep pilot, next gate, hazard and remaining time visible together. The score widget should read like **1,120 total · 90 pending · next ×3**. The total already includes secured points.

Keep global hotkeys away from editable elements and native button activation. Preserve keyboard steering after a pointer action. Distinguish pointer capture for each control, clear only the released finger, handle cancel and lost capture, and deduplicate secondary-touch pointerdown and click. On blur or menu clear every queue. A held key across a restart must be released before its next edge. Prevent a held Enter on a result from selecting the next item.

Use text, silhouette and contrast together. Ghost off and steady camera must remain useful. Prefer a static outline and shrinking bar over zoom, shake or flashing. Use the project’s optional procedural audio for short, distinguishable event cues. No action requires hearing, vibration, colour discrimination or a precise roll. Announce state changes politely, never every frame. Drive the roll notch and deadline from the current simulation snapshot, separate from the roughly 100 ms HUD refresh. Keep both Retry and Leave visible when the stamp appears.

### Result copy and reading order

1. **Outcome.** “Rock contact · 901 of 1,775 m.” or “Coast complete · 8/8 rings.”
2. **Progress.** Position marker at `clamp(z / finishZ, 0, 1)` and a labelled prior-best marker from the same key. Floor non-finish percentages and cap them at 99. Only an eligible finish can display 100%. Never invent a prior best.
3. **Cause and next attempt.** Use the last authoritative event and the actual claim state. “The flag was 1.77 m outside reach” describes a 6.77-unit centre error on a 5-unit target. An impact before the pennant's z plane has no crossing error to report.
4. **Breakdown.** Base, secured, lost, score, elapsed time, gate count, roll count, optional route and exact comparison basis. Use hundredths for the time, separate from the ordinary whole-second formatter. Distinguish “Saved on this device” from “Best this visit”.
5. **Actions.** Retry takes first focus. Leave is adjacent. Additional details and collection are optional.

## Ghost protocol

Record only a Solo pilot's best scoring finish, with lower elapsed ticks breaking equal scores. Playback is a transparent guide. No collision, HUD steering, gate history, shadow, sound, score or wind contribution. Use a non-interactive outline with adjustable visibility and a labelled hide switch. Reduce opacity near a shared silhouette and hide any projection that would cover a ring opening or danger cue. Fall back to the split alone.

- Sample at tick 0 and every sixth simulation tick, **20 Hz**. Append the finish if off-grid. A 120 s limit gives 14,400 ticks and at most **2,401** samples. Require `1 + ceil(finishTick / 6)` entries, with the final timestamp taken from `finishTick`. Record the pose after each accepted step even when several samples occur in one presentation update.
- Use little-endian 12-byte samples. Store signed x and unsigned y,z in tenths of a game unit, signed pitch and yaw in milliradians, and unsigned combined bank plus trick angle modulo a turn in 65,536 parts. All six fields are 16-bit. Use the same yaw helper as the plane. Reject out-of-range values before casting. Never wrap a bad position.
- Bound raw data to **28,812 bytes**, or **38,416 base64 characters** excluding the header. Require codec version, comparison key, best score, finish tick, count and exact byte length. Verify finite decoded bounds, starting point, strictly increasing rounded z, plausible adjacent travel and a terminal pose consistent with finish. Reject unknown versions and mismatched records before allocating large buffers.
- Interpolate poses at the pilot's simulation time, with shortest-arc angular interpolation. For a split, find the two ghost samples bracketing the pilot's z and interpolate their time at that z. Display `playerTime − ghostTimeAtZ` as “ahead” for negative and “behind” for positive values. Round to tenths, say “level” at rounded zero. No extrapolation before start or after finish. Hide the ghost at its finish and show the final split only when both finishes are available. Label it “Best score flight”. A faster time can still lose on points.
- Capture into a bounded attempt buffer. On crash, inferior finish, mode change or disposal discard it. Promote only on a strict record improvement or an exact tied replay when its matching trace was evicted. Store **one** device-local ghost across all Solo cells. The picker identifies which best has replay data. Preserve other scores when evicting a trace. Disabling display immediately stops drawing it. Provide a separate “Forget ghost” action scoped to the trace only.

## Save and rollback contract

Extend the existing `driftwing.v1` envelope with a validated optional `trials` subtree. Preserve the selected campaign level, legacy records, progression, settings and the shared 80/80/100 limits. A Trials-only launch never calls the campaign selector or its history append. A preference write during a trial uses the preserved campaign course.

| Proposed field | Bound and validation |
| --- | --- |
| `version`, preferences | Schema 1, booleans for ghost visibility and recovery guidance. Empty defaults on absent data. |
| `solo` | Up to 18 current cell summaries, stable catalogue IDs. Best score, finish ticks, gate counts and furthest attempt distance kept separately. |
| `tours` | Up to three valid complete summaries, three matching leg totals, elapsed ticks, legal picks and exact route version. Never persist an incomplete checkpoint. |
| `stamps` | At most 18 distinct known cell IDs, style derived from the catalogue. No timestamps, purchase state or player identifiers. |
| `ghost` | Zero or one validated encoded Solo trace matching a retained best. No input log, free-flight buffer or hidden upload. |

Allow at most **64 KiB of serialized UTF-8** for the extension, including the encoded ghost. Check counts, byte lengths and catalogue membership before decoding. Validate ordinary score bounds separately from trial totals. For current finite courses cap trial scores conservatively at 100,000 per leg, count all evaluated gates, and require valid finish ticks. Drop malformed entries independently. A changed rules/layout key retires the affected comparison and trace. Preserve earned stamp IDs for unchanged cells. Record a migration when increasing capacity.

On an eligible change, normalize once, serialize, write and compare exact readback. On a quota failure discard the ghost and make one smaller attempt. If readback differs, preserve the current visit in memory and report the failure without a blind overwrite. On unavailable storage keep playing. Where a second tab has changed the stored value, re-read and merge compatible bests, longest distances and stamp sets, retaining newer unrelated campaign fields. Do not promise transactional cross-tab synchronization. Treat an unknown future schema as read-only, skip destructive rewrites and explain visit-only behavior.

A legacy build reconstructs only known fields. Roll back with the tolerant parser still present and disable the entry point first. A full historical binary rollback risks losing trial metadata on its next save. Keep campaign preservation the priority and test this path before exposing the new mode.
