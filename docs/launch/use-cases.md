# Five Coast Solo route decisions

Download the [offline score reader](index.html) and open it locally. Its data comes from the [Coast Solo simulation receipt](../results/2026/12-30/coast-trials.md) for course `v2-coast-94-1`. Switch between **Secure after G8** and **Never Secure**. The first banks the pending bonus on the first tick after gate eight. The second leaves only the base score.

To reproduce the flight simulation, run `node scripts/replay-coast.mjs --json` from a checkout with Node 24. Use the other schedules in the [replay script](../../scripts/replay-coast.mjs) to extend the comparison. The [browser game](https://driftwing-alvaro.vercel.app) offers campaign and free flight. This study does not write a game record.

| Tape | Ticks | Gates | Base | Secured after G8 | Total with Secure |
| --- | ---: | ---: | ---: | ---: | ---: |
| Usual | 4,570 | 8 | 1,743 | 820 | 2,563 |
| Cut | 4,538 | 8 | 1,691 | 1,060 | 2,751 |
| Near | 4,541 | 8 | 1,675 | 1,100 | 2,775 |
| Wide | 4,544 | 8 | 1,653 | 860 | 2,513 |
| Impact | 2,306 | 3 | 427 | 0 | 427 provisional |

## 1. Establish a reference line

Select **Usual**. Inspect the 31.74 m clearance and 18.91 m distance to the flag. Toggle Secure and see the 820-point change. When testing a route adjustment, keep course, rules and banking schedule fixed.

## 2. Decide whether to cut inside

Select **Cut** and compare it with Usual. You save 32 ticks. The inside line gives up 52 base points and earns 240 extra secured points. That works out to a 188-point advantage with the late Secure. Choose **Never Secure** to make the trade-off visible.

## 3. Optimize for total points

Select **Near** and restore Secure. This tape adds a 0.25 s correction from 14.25 s. It takes three ticks longer than Cut and loses 16 base points. The extra closing target adds 40 secured points. Check the net gain of 24.

## 4. Separate the flag from gate completion

Select **Wide**. A 0.50 s correction still reaches eight gates but misses the pennant. Compare the 6.77 m flag distance with Near's 3.47 m. Inspect the event stream for the fork outcome before attributing a score difference to time.

## 5. Reject a faster crash

Select **Impact**. The one-second correction ends at the spire after three gates. A provisional 427 points and fewer ticks cannot qualify it for a record. The flag distance is unavailable because the impact came first. Exclude this tape from finish-time rankings.
