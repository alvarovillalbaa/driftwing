# Flight module contract

Last updated: 2026-12-30

## Coast Solo trial

The [Coast calculation](results/2026/12-30/coast-trials.md) uses the ordinary fixed-step integrator. A separate constructor accepts only the reviewed Solo comparison key. The [game module](results/2026/12-30/coast-solo.md) starts it from Wind Trials → Fly Coast and restores the selected campaign course on exit.

```js
import { createTrial, stepFlight } from './public/src/flight.js';
import { COAST_TRIAL } from './public/src/wind-trials.js';

let state = createTrial(COAST_TRIAL);
state = stepFlight(state, { bank: 0, pitch: 0, trick: false, secure: false }, 1 / 120);
```

- `state.mode` is `solo`. The finite course, physics, hazards, `lastEvent` and `score` retain their ordinary meaning. The campaign record writer rejects Solo mode and any flight carrying a trial ledger. A retry calls `createTrial` again.
- Pass the current button levels. Rising edges for Secure and Roll survive a frame with no simulation ticks. The next tick consumes each edge once. A held press cannot claim a later award.
- The game uses an alternative for one-shot Solo actions. `actionTick(state, secondsSinceFrame)` assigns the first simulation tick after arrival, accounting for the carried remainder and 100 ms frame cap. Pass a read-only `Map<tick, { secure?, trick? }>` as the optional fourth argument to `stepFlight`, leaving those button levels false. The caller drops consumed ticks and clears the map on mode changes. Steering remains continuous.
- The frozen `state.trial` exposes the comparison key, pennant, fork status, integer tick, chain, inclusive deadline, balances and an ordered `events` batch for the latest frame. Gate numbers start at one. Use the event sequence within one attempt when consuming frames. Stop stepping at terminal status, as repeated calls return the same state.
- Crossing G4, the pennant and G5 in order replaces G5's 30 points with 90. A roll completed within 0–11 ticks adds 30 to the next pass. Closing targets add 10 at G7 and G8 within 80% and 60% of their radius. The multiplier climbs to ×4. Miss or expiry forfeits pending points. Secure transfers the balance after crossings and before finish. Contact takes precedence.
- `trial.result` is null until settlement. Its `total` is base plus secured. A crash or timeout leaves an ineligible provisional total. The final gate has no timer and the finish forfeits any amount left unclaimed.
- `solo.js` reads the ledger for the HUD and visit-only comparison. The highest eligible total wins, with fewer ticks breaking ties. The separate distance mark includes failed attempts. Neither result goes through campaign saves. The renderer uses the same flag plane, closing ratios and roll eligibility as the integrator. The roll notch and optional intercept chevron are predictions only.

## Generated-level edition

`MAPS` owns biome identities; `levelId(map,seed,level)` / `parseLevel(id)` validate canonical `v2-<map>-<uint32 seed>-<1..50 level>` identities. `getCourse` reconstructs immutable seeded geometry through a bounded 64-entry cache. `COURSES` contains generated previews, never authored coordinate scenes. New runtime courses always use a full generated identity; plain biome IDs remain preview/old-record identities.

Courses additionally carry `map`, `seed`, `level`, `phase`, `startSpeed` and `obstacles: [{id,x,z,radius,base,height}]`. `getWorld(course,zMin,zMax,mode)` supplies bounded obstacle/thermal queries for physics and rendering; free mode reconstructs only queried deterministic chunks. `sampleWind` takes an optional sixth `mode` argument so free-flight gusts and thermals agree with its world.

Flight state adds `tricks`, `trickAngle`, `trickActive`, `nextTrickZ` and a held-input latch. `stepFlight` accepts boolean `trick`. The roll's visual angle does not replace the pilot's bank input; its speed cost and completion points are authoritative mechanics. Spire collisions sweep the movement segment through an expanded vertical cylinder and stop position/time/lift at first contact before awarding any roll completion. Rendering reads the same base, height and radius.

Queued touch-roll requests survive frames without a physics substep. Releasing the flight stick clears only that stick; pause, hide, blur and mode changes clear all held/queued input. A second touch action must not disappear because the steering finger was released.

`records.js` normalizes `progress: {level,levels,completed}` and exports `rememberLevel(save,id)`. Generated finishes require all gate crossings and valid record fields. Campaign advancement is separate from best-score replacement, occurs once per identity and caps at level 50. `writeSave` checks literal readback. Storage remains `driftwing.v1`; the generator version is encoded in each new level identity. Old records remain separate from generated-map scores within the bounded record store.

The existing coordinate, input, lifecycle and sound contracts below continue to apply. Historical authored-course descriptions and browser receipts do not prove this changed edition.

All modules are native ESM. Coordinates are metres: x right, y altitude, z forward. Inputs are normalized to -1..1: `bank` positive turns right, `pitch` positive raises the nose. Time is seconds; roll/pitch are radians and velocities are metres/second.

`public/src/flight.js` exports:

```js
COURSES // array of course objects below
getCourse(id) // known course; safe fallback to the first
createFlight(courseId, mode = 'course') // new state, status 'flying'
stepFlight(state, controls, dt) // returns the next state; does not mutate inputs
sampleWind(course, x, y, z, time) // { x, y, z, label }
terrainHeight(course, x, z) // ground altitude used by physics and renderer
```

Course shape:

```js
{
 id, name, subtitle, difficulty, description,
 colors: { sky, horizon, sea, land, accent },
 start: { x, y, z },
 gates: [{ x, y, z, radius }],
 thermals: [{ x, z, radius, strength, base, top }],
 wind: { x, z, gust },
 bounds: { halfWidth, ceiling }, limitSeconds
}
```

State always includes:

```js
{
 courseId, mode, status, // 'flying' | 'finished' | 'crashed'
 x, y, z, vx, vy, vz, roll, pitch, airspeed, time,
 score, gateIndex, passed, missed, streak, bestStreak, updraftSeconds,
 wind: { x, y, z, label },
 lastEvent: null // or { id, type, text }; id changes for each discrete event
}
```

`stepFlight` accepts only finite bounded dt and subdivides integration for stable results; no giant catch-up step. Status after finishing/crashing is terminal. A gate is scored at most once on crossing its z plane, including a crossing between frames. Final rings and the finish threshold must be reachable. Missing a ring is distinct from crashing. Free-flight does not end at the course finish or a course time limit and does not write a course record.

`public/src/renderer.js` exports `createRenderer(canvas)`, returning:

```js
{
 resize(width, height, pixelRatio),
 render(state, course, { steadyCamera, preview = false }),
 destroy()
}
```

The renderer owns canvas dimensions and drawing only. Use `terrainHeight` for scenery/ground consistency, display the next gate distinctly, visualize actual thermal fields and keep the plane visible. It may project 3D geometry through a 2D canvas; it must not claim a WebGL or scientific simulation backend.

Root-owned `game.js` will provide the DOM shell, controls, state machine, animation-frame timing, sound, HUD and records. Renderer/core owners should message root before changing this contract. Keep sources and controls independent of browser-only globals so mechanics can be checked with Node.

Pausing clears held controls and refreshes the HUD in the same transition. A
paused display must reflect the last simulated position immediately, without a
later throttled frame changing the visible values after the flight has stopped.

## Sound and browser lifecycle

`audio.js` returns `setEnabled(next)`, `update(airspeed, wind, flying)`,
`chime(type)` and `destroy()`. Sound is optional and enabled only from user
actions. `setEnabled` records intent and invokes AudioContext resume before its
first asynchronous suspension. A newer intent owns resume outcomes; old failures
cannot disable the current graph. Partial initialization failures release the
graph so another user action can retry. Its boolean result describes the current
request, not a promise that an older request still owns UI feedback.

The game saves sound intent and updates its label/pressed state synchronously.
A shared request generation and flight number guard asynchronous startup/toggle
results before they change preferences, notices or activity. A current failure
turns sound off without ending the flight. Activity uses the current mode and
visibility, so a delayed success cannot resume sound in a paused flight.

Inactive updates mute the master output, including already scheduled tones;
the wind envelope retains its existing fade. Pass tones require active flight.
The synchronous finish cue follows the transition to the result screen and may
play there when enabled and running. Menu, sound-off, hide and blur mute it.
Terminal page departure disposes the graph and renderer, invalidates pending
sound results and prevents queued frames from drawing again. Disposal is
idempotent and handles close rejection. A back/forward-cache departure instead
keeps resources available and the flight paused on return.

These contracts have authored module/VM checks; see the
[sound receipt](results/2026/10-28/sound-ownership.md). The
[four hosted journeys](results/2026/11-05/gameplay-browser-checks.md) additionally
observe real tab hide/blur pause, frozen paused HUD, control/restart recovery,
earned records and storage failure. Native sound-toggle UI passed; audible
WebAudio output and back/forward-cache lifecycle acceptance remain unverified.
