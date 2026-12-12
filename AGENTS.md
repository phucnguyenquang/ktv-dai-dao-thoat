# Working on KTV Đại Đào Thoát

This guide applies to the whole repository. Start with the user's request and inspect `git status -sb`. Preserve unrelated local changes. For ongoing work, check [the tracker](docs/TRACKER.md) for an existing ID and acceptance criteria.

## Protect the two editions

- This repository and its GitHub Pages site are public. Only fictional cartoon assets belong in Git, public screenshots, tests and release artifacts.
- Personal mode reads an external image through a loopback-only Vite route. Keep the image, crops, recordings, local paths identifying people and private playtest notes outside the checkout. Never expose the personal server over a network or tunnel.
- Keep one simulation for both editions. Preserve the serve-only guard in [Vite](vite.config.ts) and the public build checks in [audit.mjs](audit.mjs). Review each new tracked path before extending the allowlist. Keep the image checks and 15,000,000-byte cap intact.
- A push to main triggers public deployment. Only push or publish when requested. Never commit generated output or credentials.

## Implement the change

- Keep player-facing copy in Vietnamese with correct accents. Preserve the playful KTV setting, clear exits and readable touch controls. For visual judgment, use `$phuc-styles` when available and follow the user's brief first.
- Put rules, movement, timers and AI in `src/sim.ts`. Keep it independent of Phaser, browser storage and DOM APIs. Use simulation seconds for gameplay effects.
- Keep Phaser rendering, input, audio integration and saves in `src/main.ts`, character and environment art in `src/art.ts`, and responsive overlays in `src/style.css`. Keep the adaptive Web Audio engine in [audio](src/audio.ts) and shuffled Vietnamese dialogue in [dialogue](src/dialogue.ts). Avoid consuming simulation randomness for presentation. See [development notes](docs/DEVELOPMENT.md) before changing IDs or save data.
- Reproduce bugs before fixing them and add focused tests. For balance changes use active pursuers and compare the same hero, map and event order before and after.

## Verify and hand off

1. Run `npm test` and `npm run build` for code, configuration or release changes. The audit reads Git's index, so include new tracked paths when checking a release.
2. For browser changes run the [Chrome smoke test](docs/QA.md) and inspect affected screens at phone and desktop widths. Report any unavailable checks separately.
3. Update [gameplay](docs/GAMEPLAY.md) when rules change, [the tracker](docs/TRACKER.md) when status changes, and [the changelog](CHANGELOG.md) for release-worthy changes. Keep proposals separate from shipped behavior.
4. Review the diff and tracked file list. Summarize what changed, tests run, remaining risks and whether a deployment happened.
