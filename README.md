# Driftwing

<!-- project-family:start -->
> **Project family:** [Games](https://github.com/alvarovillalbaa#games) · **Area:** Browser games
<!-- project-family:end -->

**Bank through gusts, thread the rings and decide whether a faster route is worth the lost points.**

[![Coast Solo data showing a recorded flight, its base score, secured bonus and spire clearance](docs/launch/preview.png)](docs/launch/index.html)

[Interactive demo](docs/launch/index.html) · [Watch the 30-second walkthrough](docs/launch/demo.mp4) · [Five walkthroughs](docs/launch/use-cases.md) · [Contribute](CONTRIBUTING.md) · [MIT](LICENSE)

**Try it offline.** Download the demo with GitHub’s **Download raw file** button and open the HTML file in a browser. No sign-in, API key or network connection is needed. Compare five recorded Coast Solo routes and toggle when to Secure. The reader shows the [recorded results](docs/results/2026/12-30/coast-trials.md). For live controls, [play the campaign and free flight](https://driftwing-alvaro.vercel.app). The browser game has no Coast Solo menu yet.

**Run the Coast simulation in one command** from a checkout with Node 24. No package install is required. Add `--json` for event details.

```sh
node scripts/replay-coast.mjs
```

---

Last updated: 2026-12-30

A little airplane. A wide-open sky. An original browser flight game where wind currents move the aircraft.

[Play Driftwing](https://driftwing-alvaro.vercel.app) · [Source](https://github.com/alvarovillalbaa/driftwing)

Source intent and implementation choices are recorded in [the product contract](docs/spec.md); the module boundary is in [the flight contract](docs/flight-contract.md).

The app uses native JavaScript modules and original Canvas/SVG geometry. There are no runtime dependencies, accounts, analytics, external assets or backend services. Course records and preferences stay on the current browser/device. This is an arcade game rather than a real-world aviation simulation.

**Wind Trials · Coast preview for developers.** Run `node scripts/replay-coast.mjs` with Node 24 to compare five recorded input patterns. The inside cut saves 32 ticks but gives up 52 base points. Try the four Secure schedules to see when that trade pays. Add `--json` for the crossing coordinates and score breakdown. This first step runs in the simulator only. See the [replay results](docs/results/2026/12-30/coast-trials.md) and [Solo API](docs/flight-contract.md#coast-solo-trial).

The current edition generates courses in six environments instead of using three fixed scenes. Choose new terrain or replay a saved seed/level. First completion advances difficulty through 50: faster launch, stronger gusts, narrower rings and denser rock spires. Space / touch Roll performs a barrel roll when height and distance allow; completing it without impact earns 250 points. Free flight generates obstacles and thermals beyond the course finish and grows harder with distance. The game fills the screen, with map selection and level replay inside its menu.

The [original implementation receipt](docs/results/2026/11-14/generated-levels.md) preserves the initial local mechanics/VM boundary. The [current delivery receipt](docs/results/2026/11-15/generated-v1/result.md) binds the generated source, native journeys and actual production bytes; the 5 November results below remain historical.

The [current qualification](docs/results/2026/11-15/generated-v1/result.md)
has 61 distinct source cases on Node 24.22.2 and four accepted native journeys:
touch/scene, keyboard/native focus, actual storage-disabled completion and the
complete six-map/progression/replay journey. Each has normal native closure on
its linked source. The generated edition is published, with anonymous H01
matching all eight production resources and the current 320px native flow.
The original failed packets and physical-device/audio/performance limits remain
explicit in the receipt. Temporary QA is retired; actual total CI was 22m41s of
the approved 30-minute cap.

Run `npm run check` for focused source checks and `npm test` for flight mechanics, records and authored sound/lifecycle boundary checks. No install is needed. Serve `public/` through a static HTTP server for play only after the applicable browser/dev-server authorization. A local filesystem URL does not support native module loading reliably.

Vercel runs the same source checks and serves `public/`. Four focused hosted
journeys passed on 5 November: desktop controls and actual tab interruption,
earned-record persistence through reload/crash/free flight, narrow emulated
touch with corrupt preferences, and completed play with native storage disabled.
The pause transition now refreshes the HUD immediately. See the
[gameplay receipt](docs/results/2026/11-05/gameplay-browser-checks.md) for the
three earlier failures, source-matched asset observations, stale workflow
deployment label and separately verified READY metadata. Physical devices,
audible output, performance and complete product acceptance remain unverified.

Sound choices now update immediately while browser audio starts. Older audio
results cannot replace a newer choice or flight; pausing and sound-off also mute
scheduled tones. The completion cue remains available on the result screen.
See the [sound-control receipt](docs/results/2026/10-28/sound-ownership.md) for
focused checks; the gameplay receipt adds real browser sound-toggle UI evidence,
without claiming audible output.
