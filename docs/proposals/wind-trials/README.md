# Wind Trials · Make the next flight a choice

**Design proposal · 30 December 2026 · Planning only**

A pilot who clears all eight rings on Coast can still see a faster line. Two streamers point left of the fourth ring's centre. A rock stands just beyond it. Stay wide for accuracy, or let the wind carry the glider close to the rock, catch a pennant and return through the fifth ring. Now decide whether to secure those points or risk them on the next turn.

That is the first playable experiment. **Can a pilot explain the trade, change their line on a second flight and tell why the result changed?** If the answer is no, improve the approach before adding upgrades.

![Measured flight paths from gate two to gate five on Coast. The inside line passes close to a rock and crosses the proposed pennant.](coast-lines.svg)

The [Coast study](coast-study.md) uses the current flight model. Both lines pass **8 of 8**. The cut is **0.267 seconds faster** but earns **52 fewer points**. A proposed 60-point premium at the lowest multiplier would just reverse that ordering. A half-second correction in the wrong direction loses the pennant but still allows a clean finish. A full second hits the rock. These are simulation results on one seed. The new rules and player experience still need testing.

## How to read the plan

| Decision | Working document |
| --- | --- |
| What changes for a pilot and why each idea belongs | This page, including the twenty-card index below |
| Exactly when points, tools and unlocks take effect | [Flight rules and balancing examples](rules.md) |
| What to change in the five current modules, UI and save format | [Engineering and interaction contracts](engineering.md) |
| Which changes can land independently, in which order and at what cost | [Implementation sequence and release decisions](delivery.md) |
| Which inputs, outputs and failure cases make each change reviewable | [Verification plan and reference runs](verification.md) |
| How to reproduce the first encounter without new game code | [Five control traces and the proposed pennant](coast-study.md) |

## Product decision

Add **Wind Trials** as a separate menu choice. Keep the existing default, generated campaign, saved levels, Just fly, ordinary score comparisons and keyboard/touch controls intact. A trial borrows an immutable course. It owns a separate record and never advances the campaign.

- **Solo** is one short score attempt. Pick a course, read a one-sentence hint, fly and see the line that earned or cost points. On replay, race your own best scoring flight. Solo requires one new action, **Secure**.
- **Tour** is three legs with two untimed choices. Fly a home course, visit another biome, then return to the same home seed with new tools. Try a line you could see on the way out. Each retry starts the current leg with its original equipment.
- **Practice** reuses a Tour leg with a fixed starting loadout. Label it clearly, suppress records and rewards, and let pilots learn a move without repeating earlier legs. Keep it independent of the future shared-code feature.
- **Finishing matters.** Missing an optional marker never blocks a finish. A crash shows what happened and where. Securing a bonus requires an explicit action. Neither playing daily nor spending money changes a result.

The six outdoor biomes ship today. The [ten miniature maps](../miniature-flight.md) are planned. Use their future choice gates as additional encounters only after their collision and replay contracts exist. No new map, account system, multiplayer service, art dependency or engine migration is needed for the Coast experiment.

### First minute on Coast

| Moment | What the pilot sees and does | Evidence to collect |
| --- | --- | --- |
| Select | “Coast · 8 rings · Catch the flag after ring 4. Secure points before a miss.” Show best, ghost switch and Start. | Can a new player start without opening help or altering a saved level? |
| G1 | Passing a ring fills a small pending counter. “Secure +30” appears on a button. It stays available while there is value to protect. | Can the pilot identify which part of the score can be lost? |
| Before G2 | The standard ring and an offset split-tail marker share the view. A streamer follows the wind. The rock silhouette remains visible. | Can a pilot point to both paths even in steady mode with sound off? |
| G3–G4 | The broad line rewards centring. The inside line sacrifices accuracy to save a turn. After crossing the flag, the cue changes to “Rejoin at 5”. | Does missing the flag leave an understandable path back? |
| G5–G6 | The rejoin resolves one award. A quieter stretch allows a secure action, recovery or a timed roll. | Can the pilot explain the single G5 award and still see G6? |
| G7–finish | A narrowing inner mark raises the precision challenge. The full ring remains valid. The final prompt shows the distance left to secure. | Does a novice still finish? Can a skilled pilot protect a late bonus? |
| Debrief | Example copy for the measured cut says “8/8 · 37.82 s · Inside cut +60 before multiplier.” Break out base, secured and lost points. Offer Retry and Choose a map together. | Ask what the pilot wants to change. Measure input to controllable flight separately. |

## Source and coverage

The reference is [Gogna's 29 December post](https://x.com/gognaa/status/2137959034422776174). The numbered links below point to the original cards. The [independent text transcription](https://github.com/luisMDev/game-mechanics-skill) confirms their order. The flight designs, values, names and estimates below are proposals for Driftwing. The source supplies ideas, not evidence that these choices improve play.

| Card | Driftwing decision | First work item | Acceptance |
| --- | --- | --- | --- |
| [01](https://x.com/gognaa/status/2137959034422776174/photo/1) · Risk versus safety | Put the extra reward by the spire. The centre line remains viable. | W04 | V01 |
| [02](https://x.com/gognaa/status/2137959034422776174/photo/2) · Protect or continue | A single deliberate tap secures the pending amount and restarts the multiplier. | W03 | V02 |
| [03](https://x.com/gognaa/status/2137959034422776174/photo/3) · Maintain a chain | Successful ring crossings extend a clock calibrated to the next gap. | W03 | V03 |
| [04](https://x.com/gognaa/status/2137959034422776174/photo/4) · Timing skill | Finish a roll just before crossing a ring. Keep the usual roll award outside that window. | W06 | V04 |
| [05](https://x.com/gognaa/status/2137959034422776174/photo/5) · Choose a build | Offer three different tools at each of two stops. Take one and lock it for that leg. | W10 | V05 |
| [06](https://x.com/gognaa/status/2137959034422776174/photo/6) · Combinations | Pair a technique with a second condition for a bounded payoff. | W10 | V06 |
| [07](https://x.com/gognaa/status/2137959034422776174/photo/7) · Counterplay | Alternate precision, lift and roll challenges. Repeating one manoeuvre cannot claim every emblem. | W10 | V07 |
| [08](https://x.com/gognaa/status/2137959034422776174/photo/8) · Competing uses | Spend one thermal charge on gust control or an upward launch. | W11 | V08 |
| [09](https://x.com/gognaa/status/2137959034422776174/photo/9) · Advance warning | Show approach, hazard and recovery using the actual world query. | W04 | V09 |
| [10](https://x.com/gognaa/status/2137959034422776174/photo/10) · Brief advantage | Let Vault turn stored lift into a short climb with a visible end. | W11 | V10 |
| [11](https://x.com/gognaa/status/2137959034422776174/photo/11) · Recovery | After consecutive misses, show a fading intercept guide. Never move a gate or slow a ghost. | W06 | V11 |
| [12](https://x.com/gognaa/status/2137959034422776174/photo/12) · Closing space | Shrink the final scoring target in two announced steps. Keep the physical corridor open. | W06 | V12 |
| [13](https://x.com/gognaa/status/2137959034422776174/photo/13) · Honest distance | Mark actual progress, prior best and remaining distance after impact. | W05 | V13 |
| [14](https://x.com/gognaa/status/2137959034422776174/photo/14) · Fast retry | Reset in memory on one action. Target under a second to steering. | W05 | V14 |
| [15](https://x.com/gognaa/status/2137959034422776174/photo/15) · A surprise | Collect original flight stamps. One per six-course set has a special finish. | W09 | V15 |
| [16](https://x.com/gognaa/status/2137959034422776174/photo/16) · Personal opponent | Replay the best local Solo trace with an honest split and no contact. | W08 | V16 |
| [17](https://x.com/gognaa/status/2137959034422776174/photo/17) · Discover a cut | Hint at the line with streamers. Measure the gain on the same seed. | W04 | V17 |
| [18](https://x.com/gognaa/status/2137959034422776174/photo/18) · Flight rhythm | Alternate difficult decisions with clear air. Reserve the tightest precision ask for the end. | W06 | V18 |
| [19](https://x.com/gognaa/status/2137959034422776174/photo/19) · Return with a tool | Preview three high routes across the home biomes. Visit each again with Vault. | W11 | V19 |
| [20](https://x.com/gognaa/status/2137959034422776174/photo/20) · Interacting rules | Wind changes trajectory, lift supplies charge, tools change motion, geometry decides rewards. | W11 | V20 |

### What to approve first

Start with the [Coast slice](delivery.md#first-playable). Its only new in-flight button is Secure. Review two equal-start runs, a miss and an impact before funding course production. Keep the ghost, Tour and collection work independently reversible. A pilot who prefers the original game should never have to dismiss a trial prompt.
