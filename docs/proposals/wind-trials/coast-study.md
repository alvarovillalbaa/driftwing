# Coast flight study · The inside cut

On **`v2-coast-94-1`**, two pilots can clear every ring and make different trades.
At G2, the usual line turns right to centre G3 and G4, then banks left for G5.
The inside cut holds the wings level and lets the wind carry the aircraft through
the left side of both rings, close to the rock beyond G4. Both return to G5.
The cut saves **32 simulation ticks** and gives up **52 ordinary points**.

## What the simulation shows

The two lines use the same starting state and the same inputs up to 11 seconds.
Each column gives a single run in the current [flight model](../../../public/src/flight.js).
Distances are in game metres. Coordinates at each plane are interpolated between
successive 120 Hz positions.

| Landmark | Usual line | Inside cut |
| --- | ---: | ---: |
| G2 · z 455, lateral position | −4.63 | −4.63 |
| G3 · z 660, lateral position | 21.15 | 3.42 |
| G4 · z 865, lateral position | 26.27 | 7.41 |
| Rock plane · z 903.80, position (x, y) | (28.82, 125.87) | (10.04, 124.49) |
| Closest horizontal clearance beyond the rock's collision margin | 31.74 | 12.98 |
| G5 · z 1070, lateral position | 7.56 | 9.25 |
| Finish · elapsed time | 38.0833 s | 37.8167 s |
| Rings passed | 8/8 | 8/8 |
| Current course score | 1,743 | 1,691 |

![Plan view through gates two to five with separate lateral and forward scales.](coast-lines.svg)

The time gain is **0.267 s**, about **0.7%** of this run. Fewer turns save time
in the existing model even though the finish distance stays fixed. These two
examples establish a choice on one seed. They do not establish an optimal route,
a typical saving or how the cut feels to a person.

## Proposed trial overlay

1. **Show the fork before G2.** Start the cue at G1 (about 5.30 s), well before the first steering decision at 11 s. Keep the ordinary rings prominent. A pair of
   wind streamers should draw the eye toward a small split-tail pennant just
   past G4. Show the rock silhouette and the way back to G5 together. The
   usual line begins banking only 1.32 s after G2. Waiting until G3 to reveal
   the choice leaves a pilot who already turned poorly placed for the cut.
2. **Cross the pennant.** Use the exact z of `spire-6-2` and a radius of 5 around
   (10, 124). Interpolate the aircraft centre on that plane, just as for a ring.
   The inside cut passes 0.49 from the centre. The usual line passes well outside.
   The pennant marks an optional target in open air. It adds no collision surface.
3. **Rejoin to collect.** Require G4, the pennant and G5 in order in the same
   attempt. Award the G5 pending amount once. A failed cut with a successful G5
   still gets the ordinary G5 amount. Clear the opportunity on a missed G5,
   crash or restart. A rock strike takes precedence over a simultaneous crossing.
4. **Compare like for like.** At ×1, securing 90 instead of 30 at G5 would turn
   the 52-point deficit into an 8-point lead if all other trial effects were
   equal. That calculation isolates the proposed premium. The runs above have
   no trial scoring code.

### What the proposed rules would pay

For these two no-roll traces, each gate arrives inside the 621-tick window.
At G7 the normalized errors are 0.196 and 0.139, both inside 0.80. At G8 they
are 0.672 and 0.608, both outside 0.60. Each line therefore gets the same
closing bonus on G7 only. The table applies the [proposed rules](rules.md)
to measured crossings. Assume a Secure press one tick after each listed gate.

| Secure after | Usual · base + secured | Cut · base + secured | Lead for the cut |
| --- | ---: | ---: | ---: |
| Every gate | 1,743 + 250 = 1,993 | 1,691 + 310 = 2,001 | 8 |
| G4 and G8 | 1,743 + 630 = 2,373 | 1,691 + 690 = 2,381 | 8 |
| G8 only | 1,743 + 820 = 2,563 | 1,691 + 1,060 = 2,751 | 188 |
| Never | 1,743 + 0 = 1,743 | 1,691 + 0 = 1,691 | −52 |

The most useful tuning question is whether pilots willingly give up that
larger lead to protect the first four rings. With G4 secured, a later miss
still leaves **300** extra points. With a single planned press at G8,
a miss at G7 erases the entire accumulated balance. Keep that distinction
visible before the fork. These are arithmetic projections, not playtest data.

### Failure and recovery

Try a little more left bank starting at 14.25 s on the inside cut. An extra
0.25 s still passes the target at a distance of 3.47. An extra 0.50 s misses
it at 6.77, yet all eight rings remain possible on the same inputs. An extra
1.00 s misses G4 and hits the spire at z 901.43, before the pennant plane.
These make useful positive, recoverable and terminal cases for implementation.

Before shipping, inspect the camera from approach to rejoin, including the
wingtips during a roll. The sweep below measures centreline clearance against
one expanded cylinder. A 24-unit wingspan can look too close even on a legal
pass. Check the visible body, rock, next ring and pennant from both lines at
320 px and desktop widths with steady camera on and off. Move the target or
reject this encounter if visible geometry contradicts a legal path. Keep the
original collision rules and the saved course intact.

## Reproduce the five traces

Measured with Node 24.24.0 on [7710b88](https://github.com/alvarovillalbaa/driftwing/commit/7710b88529a4fa1fc193d4384bfee0a6d6b6cbfa),
flight blob `65ed82770c4f36c80ba353f57c829ac9d0775f2b`. Feed this block to
`node --input-type=module` from the repository root. Start times are inclusive
and end times exclusive. Each command is a full keyboard deflection. Unlisted
controls stay neutral. This only exercises the simulation and measures where
the aircraft would cross the proposed target.

```js
import { createFlight, getCourse, stepFlight } from './public/src/flight.js'

const course = getCourse('v2-coast-94-1')
const rock = course.obstacles.find(o => o.id.endsWith('-spire-6-2'))
const planes = [...course.gates.map(g => g.z), rock.z]
for (const [usual, extra] of [[true, 0], [false, 0], [false, 0.25], [false, 0.5], [false, 1]]) {
  let s = createFlight(course.id), clearance = Infinity, missDistance = null
  const crossings = []
  for (let tick = 0; tick < 7200 && s.status === 'flying'; tick++) {
    const held = (a, b) => tick >= a * 120 && tick < b * 120
    const left = held(1, 2) || held(22, 24) || held(27, 28.5)
      || (usual && held(19.25, 20.65)) || held(14.25, 14.25 + extra)
    const bank = usual && held(11, 12.4) ? 1 : left ? -1 : 0
    const pitch = held(8, 8.75) ? 1 : held(25, 25.75) ? -1 : 0
    const p = s
    s = stepFlight(p, { bank, pitch }, 1 / 120)
    const dx = s.x - p.x, dz = s.z - p.z, rx = p.x - rock.x, rz = p.z - rock.z
    // Closest point of this swept horizontal segment to the spire axis.
    const u = Math.max(0, Math.min(1, -(rx * dx + rz * dz) / (dx * dx + dz * dz)))
    clearance = Math.min(clearance, Math.hypot(rx + u * dx, rz + u * dz) - rock.radius - 3)
    for (const z of planes) {
      if (!(p.z < z && z <= s.z)) continue
      const f = (z - p.z) / dz
      const x = p.x + f * dx, y = p.y + f * (s.y - p.y)
      crossings.push({ z, x, y, time: p.time + f * (s.time - p.time) })
      if (z === rock.z) missDistance = Math.hypot(x - 10, y - 124)
    }
  }
  console.log({ usual, extra, crossings, clearance, missDistance,
    status: s.status, z: s.z, time: s.time, passed: s.passed, score: s.score })
}
```
