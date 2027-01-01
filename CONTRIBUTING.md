# Contributing to Driftwing

Read [AGENTS.md](AGENTS.md), the [product contract](docs/spec.md) and [flight contract](docs/flight-contract.md). Choose a narrow change. State the seeded level ID, controls, tick range and expected flight event so someone else can reproduce it.

- **Flight mechanics.** Preserve one authoritative state for wind, gates, collision and score. Record the input tape and first divergent tick. Include the terminal state and eligibility separately from points.
- **Rendering.** Use original geometry. Compare visible spires and rings with their collision geometry. Rendering must leave the flight state untouched.
- **Controls.** Preserve keyboard and touch input, visible pause and restart, reduced motion and input clearing on an interruption.
- **Documentation.** Compare all five tapes in the [score reader](docs/launch/use-cases.md) with the published receipt. Keep Solo and campaign progress separate. Label provisional totals.

Run `git diff --check` and the smallest applicable source checks under the current execution limits. Use `npm run check` for changed source where appropriate. Preserve existing receipts and closed suites. Browser, device and deployment checks require their own scope. Keep original failures and link dated evidence in `docs/results/`.

Include the user-visible change, exact checks performed and unverified areas in the pull request. Keep generated records, service credentials and unrelated workflows out of the patch. See the [MIT license](LICENSE).
