# StudyTrack testing CPMS: Final re-test results

**Direction:** StudyTrack (@auto4496, @Datakung) tests **CPMS**. The other direction, CPMS testing StudyTrack in Lab 6, is in [`docs/labs/lab06/uat-results.md`](../../labs/lab06/uat-results.md).

**Cases:** [uat-retest-cases.md](uat-retest-cases.md) (UAT-07 to UAT-14).

## 1. Target release

| Item | Value |
| --- | --- |
| Release | Tag `v1.0.0`, commit `<filled in at handoff>` |
| Cloud Run revision | `<filled in at handoff>` |
| Version check | `/api/health` `commit`, read by the tester at the start of the session |
| Session | Fri 4 Dec 2026, `<T>` ICT (9 or 10 Dec if the release slips) |
| Prep milestones | `UAT-PREP-09` = `/milestones/<id>`, `UAT-PREP-12` = `/milestones/<id>`, created `<date and time>` (by T − 25 h) |

## 2. Case register

One row per execution. A re-run after a fix gets a new row (`-2`); it never overwrites a failure.

| Execution | Case | Tester (StudyTrack) | Date and time (ICT) | `/api/health` commit | Result | Evidence | Finding |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ST-UAT-07-1 | UAT-07 | | | | Not run | | |
| ST-UAT-08-1 | UAT-08 | | | | Not run | | |
| ST-UAT-09-1 | UAT-09 | | | | Not run | | |
| ST-UAT-10-1 | UAT-10 | | | | Not run | | |
| ST-UAT-11-1 | UAT-11 | | | | Not run | | |
| ST-UAT-12-1 | UAT-12 | | | | Not run | | |
| ST-UAT-13-1 | UAT-13 | | | | Not run | | |
| ST-UAT-14-1 | UAT-14 | | | | Not run | | |

## 3. Findings and decisions

None yet. A failed step gets a GitHub issue labelled `uat` (or a Discord report copied here) with the case, step, expected and actual result and a screenshot. Each finding is triaged into the [change register](../../changes.md).
