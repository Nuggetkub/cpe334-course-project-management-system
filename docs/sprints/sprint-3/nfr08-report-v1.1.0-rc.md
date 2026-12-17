# NFR-08 verification — v1.1.0 release candidate

**Result: PASS — 7 min 9.17 s against a 15-minute limit (7 min 50.83 s remaining).**

- **Requirement:** NFR-08 / AC-SR2.2 — start from a fresh clone, configure and seed the database, and complete the documented test suites within 15 minutes.
- **Run:** 16 December 2026, 17:04:38 ICT (UTC+07:00). Run ID: `20261216-100431-024`.
- **Tested revision:** Published `staging/sprint-3` at [`fd0db1ce25e7e6cbbf1f605dd1d12357d8785861`](https://github.com/Nuggetkub/cpe334-course-project-management-system/commit/fd0db1ce25e7e6cbbf1f605dd1d12357d8785861), including D-18 ([#142](https://github.com/Nuggetkub/cpe334-course-project-management-system/pull/142)), D-19 ([#143](https://github.com/Nuggetkub/cpe334-course-project-management-system/pull/143)), and CR-03 ([#147](https://github.com/Nuggetkub/cpe334-course-project-management-system/pull/147)).
- **Environment:** Windows, Docker Engine 29.9.2, Node 24.14.0, npm 11.9.0, and an isolated PostgreSQL 16 container bound to loopback. npm and Playwright browser caches started empty. Docker Engine and Node were already available as prerequisites.
- **Timing scope:** From starting the GitHub clone through the final Playwright test exit. Includes PostgreSQL container setup, environment setup from the examples, dependency installation, Prisma generation/migrations, the seed command, and the recorded tests. Optional demo and performance seed data were disabled.

| Step | Observed result |
| --- | --- |
| Prisma generation, migration and seed | Completed successfully |
| Server Vitest | 394/394 across 36 files |
| Server TypeScript check | Passed |
| Client Vitest | 106/106 across 15 files |
| Playwright Chromium | 19/19 |

The checkout started clean and stayed at the recorded commit. No source, test, or configuration patches were applied. The documented npm installs left differences in `client/package-lock.json` and `server/package-lock.json`; those differences are not part of the release candidate. The temporary database container was stopped after the measured run.

## Transcript excerpt

```text
All migrations have been successfully applied.
 Test Files  36 passed (36)
      Tests  394 passed (394)
 Test Files  15 passed (15)
      Tests  106 passed (106)
  19 passed (33.1s)
Elapsed from clone to final test exit (or interruption): 00:07:09.1668586
NFR-08 staging walkthrough: PASS, 15-minute target met.
```

This is a post-submission record of the staging run, not a rerun of the submitted `v1.0.0` release or a production verification. Earlier recorded results are unchanged. The original `walkthrough.log` is retained separately; SHA-256: `1bd8c2cb59c7cdc13c9240fb206ffea095b629bd056eb7ab14872afde6eb9701`.
