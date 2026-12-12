# Testing and releases

## Local checks

From a [configured checkout](DEVELOPMENT.md), run the simulation suite and public build.

```sh
npm test
npm run build
```

[Vitest](../sim.test.ts) checks all nine hero/map combinations, wall and sight behavior, clocks, pursuit, NPCs and events. Geometry tests disable captures. Separate seeded runs keep AI active for every map and hero. Play with active pursuers before drawing conclusions about difficulty.

The build runs TypeScript, Vite and [the release audit](../audit.mjs). Review `git status --short` and `git ls-files`. The audit checks indexed paths and working-tree contents, so untracked files can escape the local check. Review new files individually before adding them. Verify the build again with the intended release files indexed.

## Chrome smoke test

Start the public dev server on port 5173 in one terminal. In another, run the [Playwright test](../browser.spec.ts) with Google Chrome installed.

```sh
npx playwright test browser.spec.ts
```

This test selects Gà, skips the intro, sends simultaneous stick and skill touches, rotates the viewport, pauses, resumes, toggles audio, waits for capture, restarts and opens the leaderboard. It fails on page errors, HTTP errors or a request for the personal image route. Use the public edition for this test. Local dev also runs the seeded keyboard escape, legacy score migration, saved mixer settings, pause and audio lifecycle tests. Debug-dependent cases skip on production builds.

## Manual pass

- [ ] Select each hero. Read the receipt and dialogue once, then skip on replay.
- [ ] Check Vietnamese accents, selection state and HUD at 320 × 568, 390 × 844, 844 × 390 and 1280 × 800. Check reduced motion and keyboard focus.
- [ ] Test movement plus skill and interaction. Release the controls, switch tabs, resume and verify no stuck input or timer drift.
- [ ] Check all maps with pursuit active. Try a staff door, collect a clock, trigger an NPC and escape. Also verify capture and timeout.
- [ ] Verify first-gesture audio, mute persistence, scores and badges after reloading. Use a disposable browser profile for clean-save checks.
- [ ] Record device, browser, orientation, frame rate and any dropped input. Targets are 60 FPS on desktop and 30 FPS on a typical phone. Report emulation separately.
- [ ] For personal-mode changes, verify locally that only the three hero faces differ. Keep private screenshots off GitHub.

## First-time player study

Recruit at least ten first-time volunteers with consent. Provide the game without coaching. Record anonymous device class, first-run hero, map, elapsed seconds, outcome, rescue, skill use, where they got stuck, unsolicited laughs, and whether they voluntarily replay. Ask what the green arrow and lost slipper meant after the session. Keep raw notes outside Git. Compare first-run wins to 40–60% and winning times to 55–80 seconds. Report sample size and real phones separately from scripted tests.

Run `npm run preview` after the audited build. Use the printed project URL with the /ktv-dai-dao-thoat/ suffix as KTV_URL for the production smoke test.

## Publish and verify

An authorized push to main or manual dispatch runs [KTV Pages](../.github/workflows/pages.yml). CI installs locked dependencies, runs simulation tests and the audited build, then publishes only `dist/`. Run browser checks separately.

1. Match the deployment to the intended commit in [Actions](https://github.com/phucnguyenquang/ktv-dai-dao-thoat/actions/workflows/pages.yml). Check the Vite base path if assets return 404.
2. Run the smoke test against the live site.

   ```sh
   KTV_URL=https://phucnguyenquang.github.io/ktv-dai-dao-thoat/ npx playwright test browser.spec.ts
   ```

3. Verify the loaded asset names against the intended build. Add the run link and result to [the tracker](TRACKER.md), then move shipped changes into a dated [changelog](../CHANGELOG.md) entry.

If a release regresses gameplay, identify the last passing commit and isolate the failing change. Test a targeted revert or fix before the next authorized deployment. If private material appears, stop publication and notify the owner immediately. Removing a file in a later commit leaves earlier history accessible.
