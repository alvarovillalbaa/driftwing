# Wind Trials · Flight rules

[Proposal and card index](README.md) · [Engineering](engineering.md) · [Test cases](verification.md)

All numbers below are starting values unless explicitly measured. Tune from paired flights on the same input trace. A change to scoring, tools or marker coordinates gets a new rules or course revision before any new result can replace an older one.

## 1. What counts

A pilot flies all the way to the existing finish plane, 90 units past the final ring. Each gate must be resolved once as a pass or miss. A valid finish can have misses. A crash or timeout cannot set a score record. The original course awards for accuracy, streak, roll and finish remain in the base score. Trials add **secured points**. Pending points are shown separately.

| Quantity | At launch | During a leg | On retry |
| --- | ---: | --- | --- |
| Base | 0 | Existing authoritative flight score, including 250 per completed roll | 0 |
| Pending | 0 | Successful rings add awards. A miss or elapsed deadline forfeits the balance. | 0 |
| Secured | 0 | A valid Secure transfers pending here once. This survives later misses. | 0 |
| Multiplier | ×1 next | Count consecutive passes since the last reset, capped at ×4. | ×1 next |
| Lost | 0 | Sum amounts forfeited. Debrief information only. | 0 |
| Charge | Empty | Only equipped Tour legs and their practice variants can earn it. One fill per leg. | Empty |

**Trial total = base + secured.** Never add the pending display or subtract a loss again. A crash shows a provisional breakdown, including earlier secured points, and the reason it is ineligible. A Tour counts only completed legs. Keep a separate best distance for failed attempts.

### Ring transaction

For a successful crossing, let `r` be the interpolated distance from the gate centre divided by its physical radius. Existing flight code owns that test. Use exact values until display.

1. Choose one line award. Normal pass **30**. A completed route through a standard or high pennant **90** instead. A route can replace only one ring's amount. Never add 30 and 90 together.
2. Add **30** for a timed roll, **10** for a qualifying closing target, and the Tour contributions below. These bonuses require a pass. Neither cue alone nor an attempted roll pays.
3. Increment chain length. Multiply this ring's sum by `min(4, length)` and add to pending. Show the factor actually used on the award and label any preview as “next”.
4. Start a deadline from the crossing tick. The next valid ring refills it. Roll, boost, pause, a ghost or crossing a marker cannot extend it.
5. On a Secure edge, transfer the entire positive balance, clear it and reset the chain and deadline. At zero, ignore the edge without a sound, animation or future credit. Securing never resets the ordinary streak, a live route, equipment or roll eligibility.

**One tick, one order.** Expire overdue points, check movement and terminal hazards, resolve the roll and crossed targets, apply a queued Secure edge, then settle the finish. A same-tick miss clears the pot before Secure. A same-tick pass can be secured even from zero. A crash cancels the edge. See [the full order](engineering.md#the-simulation-tick).

The first level's nominal 205 / 48 ≈ **4.27 s** gate interval makes a fixed two-second chain impractical. Derive a window per interval. With `clamp(value, min, max)` and 120 simulation ticks per second, use

```js
const seconds = clamp((next.z - gate.z) / course.startSpeed + 0.90, 2.75, 6)
const lastValidTick = passTick + Math.ceil(120 * seconds)
```

Level 1 gives **621 ticks** and level 50 **383 ticks**. At the exact deadline a pass or Secure still counts. On the next tick expire the old amount before processing new successes. A late pass starts at ×1. A miss forfeits the balance and resets the chain immediately. A later pass still earns normal points.

After the final pass, replace the timer with **distance to finish**. Warn one gate in advance, keep Secure available through the finish tick and resolve any remaining balance as lost at the line. No surprise auto-collection. If pilots routinely cannot read or hit this window, test a longer, versioned Trials-only run-out or moving the last award earlier before expanding the catalogue. Never shift a legacy finish.

### Worked comparisons

| Sequence | Pending after action | Secured total | Explanation |
| --- | ---: | ---: | --- |
| Pass G1, then G2 | 90 | 0 | 30 × 1 + 30 × 2 |
| Secure before G3 | 0 | 90 | Next award restarts at ×1 |
| Pass G3, pass G4, cross pennant | 90 | 90 | The flag arms a claim. It has no cash value alone. |
| Pass G5 by the cut | 360 | 90 | 90 + 90 × 3 |
| Press Secure, then miss G6 | 0 | 450 | All 450 survive. The ordinary streak breaks. |
| Alternatively, miss G6 without securing G5 | 0 | 90 | 360 lost, 90 retained |

**Counterfactual on Coast.** Hold other effects equal and secure immediately before G5. The usual line earns 30 and the cut earns 90. The [measured](coast-study.md) 52-point base disadvantage becomes an 8-point advantage. At ×4 that premium grows to 240 before accounting for accuracy. Check that pilots still voluntarily choose the safer line. Lower the premium or cap its multiplier if one line always wins.

## 2. The flight itself

### A route is a claim, never a second finish

Store a fork as an immutable record with an approach plane, prerequisite gate, pennant centre and radius, rejoin gate, optional tool requirement and cue identifiers. The first Coast fixture uses G4 → `(10, 124, spire-6-2.z)` within radius 5 → G5. Evaluate the pennant on `oldZ < markerZ <= newZ`, with x and y interpolated on the same swept segment. A boundary hit counts. Track one of `available / armed / crossed / resolved / failed` per fork.

- Preview both options before commitment. The main rings stay visible. A directional pair of streamers hints at the gap, a flag shows the opportunity, a solid rock silhouette shows the cost. The small flag cannot be the sole long-distance cue.
- Passing the prerequisite arms the attempt. A valid crossing changes the prompt to the numbered rejoin. Missing either leaves the ordinary rejoin award available. Cashing out does not erase the claim.
- Consume the claim once at the rejoin, including on a miss. An impact cancels unresolved claims. Allow at most one route to resolve per gate. Timing, closing target and equipment bonuses can still stack.
- Reject any route where a decorative opening implies safe clearance the physics does not provide. Compare the aircraft silhouette through the turn and roll. A legal centreline alone is insufficient.

### Timing, recovery and pressure

**Roll timing.** Give the usual roll 250 on completion. If a valid gate follows within the same or next 11 ticks, award a single additional 30 before the multiplier. A gap of 12 ticks is late. A miss consumes that opportunity. When a roll and a gate resolve in one substep use the existing completion-before-gate order. Keep the 1.05 s duration, clearance, speed cost, edge latch and 200-unit spacing. A small notch on the ring previews when to start using predicted time to plane and current forward velocity. The prediction is advisory. Only the actual completion tick counts.

**Recovering the line.** One miss highlights the next ring. Two successive misses add an optional intercept chevron for the next gate, using current position and velocity extrapolated to its plane. Point toward the centre, cap to the view and mark occlusion. Remove on a pass, disable, restart or terminal state. If the next gate is missed, recompute for just the following gate. Never widen the ring, change wind, hide an obstacle or alter a rival's pace.

**Closing target.** At the third-to-last gate preview the two final rings. Their optional inner radii are 80% then 60% of the existing radius. Label the inner outline “+10”. The outer ring always uses ordinary collision and scoring. An outer-only pass continues the chain. No shrinking wall or extra crash plane.

**Rhythm.** On an eight-gate course, teach on G1, preview at G2, build through G3–G5, recover on G6 and peak at G7–G8. On longer courses, reserve the last two gates for precision and leave a full ordinary interval after a rejoin. Give at least one unobstructed approach with no optional action after each difficult segment. Leave the Tour stops untimed. Use quieter scenery and fewer cues on the rest interval without hiding actual hazards.

## 3. Solo catalogue

Offer one reviewed seed per outdoor biome at each of levels **1, 25 and 50**, for **18** Solo cells at full release. These are presets available independently of campaign progress. Start with one validated Coast seed. The remaining seeds must be selected by the procedure below. Never silently assign a random seed to an existing record.

| Biome | Ordinary reading of the route | Inside line to prototype | Counterexample to test |
| --- | --- | --- | --- |
| Coast | Centre G3 and G4 | Let the crosswind take a shallower line near the rock | Small left correction loses the pennant but allows G5 |
| High Ridge | Approach upwind of the crest | Use the leftward drift to skim a shoulder | Turning too soon must leave an open recovery corridor |
| Cloudline | Follow the high ring above a soft cloud layer | Shallow dive along a visible rising column | The cloud must never obscure a solid or imply lift outside the field |
| Red Canyon | Match the narrow centre corridor | Thread a shoulder gap with a late rejoin | Verify the tighter 190-unit half-width and the nearest rock together |
| Emerald Isles | Trace the rings out over water | Cross a headland with one fewer bank | Water glare cannot disguise a solid or the return ring |
| Afterglow | Maintain altitude against the sky | Descend through the lee of a silhouette | Test contrast with steady camera, sound off and colour removed |

These five additional encounters are design targets. Find actual compliant geometry before fixing their names or coordinates. Use `getCourse` to inspect frozen candidates offline in a focused development check. For each cell start with seed 94, then ascending valid seeds up to 64 candidates, in a fixed order. Generate no alternate geometry under a v2 identity. Record chosen seed, obstacle suffix, target plane and radius, timing windows, input traces and rejected cases. Ship a small static manifest, never a search loop in the player's frame.

Require two full-pass traces, one recoverable miss, one clear failure and a measured faster cut over the same start and finish. Target ≥0.15 s saved on the reference pair with repeatable controls. Reject a shortcut that only appears faster through scoring or camera changes. Aim for ≥2.5 s of visible warning before the first steering decision on each reviewed line. Require at least 3 units of extra swept clearance beyond the collision radius on both ideal traces and check the visible wing separately. If a cell fails, keep it out of the selector and revisit the target. Log any reduced release scope.

## 4. Tour · Leave, learn, return

Ship three routes at level 1 first. Each uses validated Solo cells. The final leg repeats the exact first seed, so the pilot can test what changed. A complete Tour score is the sum of three eligible leg scores. Break ties by lower total flight ticks. Stop time never enters the comparison.

| Tour | Leg 1 · spot a high route | Leg 2 · practise a new tool | Leg 3 · revisit |
| --- | --- | --- | --- |
| Headland | Coast, above a shoreline landmark | High Ridge, crosswind control | Coast, climb back over the headland |
| Sandstone | Red Canyon, above a shoulder | Afterglow, launch between silhouettes | Red Canyon, approach the high flag from the lee |
| Archipelago | Emerald Isles, above a headland | Cloudline, learn the lift cue | Emerald Isles, use the same headland as a launch mark |

The high flag is a **bonus**, with its own prerequisite and rejoin. Both home legs use the same positions and route exclusions. In leg 1 a hollow outline says “Return with Vault”. In leg 3 a filled outline shows a high pennant behind a climb opportunity. A high flag requires a real active Vault at crossing and a subsequent clean rejoin. It cannot replace a required ring. Place it in a different interval from the regular fork. If both do not fit with recovery space, omit the regular fork on both home legs and version the overlay. Keep the underlying seed. Use paired solo and equipped traces to ensure the tool opens a genuinely different line. No wall, teleport or bonus for touching the outline.

### Two stops and nine combinations

Freeze on the results screen. Show the next biome, three equally sized options, their conditions and one example. A choice is a single explicit action with no default timer. Offer the same three options on every retry of a route, in stable order. No rerolls. Leg 1 uses stock equipment. The first selection applies on legs 2 and 3. The second applies on leg 3. On retry restore the leg's initial choices, empty counters and frozen earlier totals. Menu leaves the Tour. Completed records survive. In-progress Tours last for this visit only.

| First stop · technique | Earn +15 on a pass when… | What asks for a different technique |
| --- | --- | --- |
| Sight | The centre error is ≤35% of the radius and the plane is upright, `abs(roll) ≤ 0.20` with no active trick | A flag at the outer edge pulls the pilot away from centre |
| Lift | At least 30 of the last 120 simulated ticks, including this one, had actual `wind.y > 0.5` | Dry gaps have no lift to harvest |
| Tumble | A completed roll occurred since the previous evaluated gate, or launch for G1 | Low clearance and short intervals can prevent a new roll |

| Second stop · condition | Earn +10 on a pass when… |
| --- | --- |
| Thread | A valid pennant resolves at this gate |
| Rhythm | The chain reaches at least ×3 on this gate |
| Return | The preceding evaluated gate was missed |

If both selected predicates hold, award **50 total** from equipment in place of 15 + 10. Only one evaluation per pass. The three techniques and three conditions yield nine pairs. For example, a Lift + Thread pass that completes the cut at ×3 yields `(90 + 50) × 3 = 420` pending before any precision or timing award. Demonstrate an earning opportunity for each pair in each Tour, 27 cases in total. Show incompatible opportunities before selection. If a pairing is unreachable throughout a route, change that route or the condition before shipping.

**Counterplay test.** Place distinct centre, thermal and roll emblems on reviewed opportunities. A centre emblem rejects an active roll, a lift emblem requires measured exposure, and a roll emblem requires a fresh completed roll. An emblem identifies what can earn the technique bonus. It grants no extra points of its own. Vary their arrangement so a single repeated input cannot clear every challenge. No loadout can turn a legal ordinary pass into a miss.

### One charge, two flight decisions

On legs 2 and 3, earn one charge after **60 consecutive ticks** of actual `wind.y > 0.5`. Both Lift and charge use the raw pre-integration wind sample used for motion on each completed tick. Reset the partial count on exit. Only one fill per leg. Make charge availability visible before the fork. Air and visual effects do not fill the meter while paused. Choose one action on a fresh edge.

| Action | Proposed change to motion | End and constraint |
| --- | --- | --- |
| Shelter | For 360 ticks halve the sampled lateral wind contribution to the aircraft's target x velocity. Keep the real wind vector visible. | Display remaining time and restore normal response through the existing velocity smoothing. No protection from contact. |
| Vault | For 180 ticks add 9 units/s to target vertical velocity before existing smoothing. Show a short climb arc and remaining time. | Fade the marker over the last 60 ticks. Only the marker fades. The existing sink, trim, ceiling, spire contact and roll speed cost remain active. Vault imposes no extra speed cost. |

Reject a spend without a charge. If both arrive in one tick, consume once for Shelter and show which action won. Count the accepted input tick as tick 1. Apply through tick 180 for Vault or 360 for Shelter, inclusive. A charge earned this tick is usable next tick. High routes must follow a reachable thermal by enough time to read and activate the tool. A pilot may use Vault earlier for a normal climb instead of the flag. Preview ceiling risk, never cancel an actual impact. Preserve the underlying wind field and include any applied modifier in the presentation snapshot.

**System interaction to prove.** A pilot rides real lift, stores charge, secures an early chain, then spends Vault to reach a high pennant. The climb changes ring error and can make a roll ineligible near the ceiling. Another pilot spends Shelter in the same gust and keeps a centred chain. Require both finishes on the same fixture. Reward legal alternate lines through the same rules.

## 5. Stamps and return visits

Give an original static stamp on the first valid Solo finish of each of the 18 cells. Display it beside Retry with no forced reveal. One cell per tier gets a special ink treatment. Derive its position deterministically from the catalogue edition and tier, rotate among the six maps, and verify exactly one per complete set. Never reroll it on retry or reload. Each complete six-map tier therefore includes one special stamp. A replay already stamped shows its flight breakdown and best comparison. No odds-based score, duplicate currency, power advantage, purchase, streak expiry or daily attendance requirement. Offer plain outlines for reduced motion. A missing save keeps the collection in memory for the visit.
