# Project tracker

## Current baseline

The public cartoon edition is [live](https://phucnguyenquang.github.io/ktv-dai-dao-thoat/). The personal edition runs locally. The original launch commit was [4d54773](https://github.com/phucnguyenquang/ktv-dai-dao-thoat/commit/4d54773) on 2026-12-12. See [release history](../CHANGELOG.md) and [test procedures](QA.md).

## Work queue

Version 2.0 is live on GitHub Pages. Physical device and first-time player reviews remain open.

| ID | Status | Work | Acceptance evidence |
| --- | --- | --- | --- |
| KTV-001 | Proposed | Test on physical phones | Record iOS Safari and Android Chrome results in both orientations, including simultaneous inputs, resume and FPS against the 30 FPS target. |
| KTV-002 | Proposed | Check difficulty with first-time players | Record anonymous hero, map, finish time or capture point and skill use. Compare winning times with the 55–80 second design target and first-run wins with 40–60% before tuning. |
| KTV-005 | Ready | Human comedy and listening pass | Use the first-time study in QA. Check phone speakers, voluntary replays and which lines land. Keep participant notes private. |

## Verified work

| ID | Completed | Evidence |
| --- | --- | --- |
| KTV-008 | 2026-12-12 · Local 2.1 juice, pursuers & receipt | 51 simulation tests passed, audited public build passed (23 tracked files, 1,438,252 bytes), and all 3 Playwright Chrome smoke tests passed (multi-touch, active-pursuit keyboard escape, audio/mixer lifecycle). Not yet deployed to GitHub Pages. |
| KTV-007 | 2026-12-12 · Public 2.0 | [Deployment 11a2158](https://github.com/phucnguyenquang/ktv-dai-dao-thoat/actions/runs/48976205056) passed. Live JS and CSS matched the audited build byte for byte. Chrome verified touch controls, pause, capture and replay. |
| KTV-006 | 2026-12-12 · Local 2.0 integration | 48 tests including nine active-pursuit escapes. A 20-seed scripted sample per hero and map produced 77 wins in 180 runs, mean winning time 64.1 s. Three Chrome tests and the built Pages-path smoke test passed. This does not measure first-time players. |
| KTV-004 | 2026-12-12 · Character reactions | Reviewed five outcomes in Chrome, including small phone layouts and a reduced-motion timeout. |
| KTV-003 | 2026-12-12 · Escape regression | Chrome keyboard driver reaches EXIT with active pursuers and verifies current and legacy scores after reload. |
| KTV-000 | 2026-12-12 · Public launch | [Deployment passed](https://github.com/phucnguyenquang/ktv-dai-dao-thoat/actions/runs/48973179303). The launch checks included 22 simulation tests and a separate public Chrome smoke test. |

## Updating this file

Use the next unused KTV number. Move each item through Proposed, Ready, In progress, Blocked or Verified as appropriate. Record a blocker and the next action if work stops. Move completed rows to Verified work with a date and evidence. Keep player-facing release history in the changelog.

For bugs, copy the following fields below the queue. Use public-safe evidence only.

```md
### KTV-NNN · Short symptom
- Status and impact
- Commit, browser, device and orientation
- Hero, map, NPCs, events and time remaining
- Steps to reproduce and frequency
- Expected outcome
- Actual outcome
- Acceptance check and regression test
- Fix commit and verification evidence
```
