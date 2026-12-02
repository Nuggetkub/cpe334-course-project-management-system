# Three-sprint delivery plan

Version 0.15 · 2026-12-02 · UAT re-test cases in the repo ([uat-retest-cases.md](sprint-3/uat-retest-cases.md)), proposed session 8 Dec. (v0.14: 2026-12-02, D-16 done (#128); plan v0.13 merged (#127); D-17 open.) (v0.13: 2026-12-01, `v1.0.0` moved from 10 Dec to 6 Dec, so that NFR-09, the deployed checks and the UAT re-tests run on the deployed release; 10–11 Dec kept for fixes.) (v0.12: 2026-11-30, UAT Student account (#124) and CR-02 (#125) done; D-16 and D-17 open.) (v0.11: 2026-11-29, F-13 done (#122); D-15 done (#121); D-16 and D-17 open.) (v0.10: 2026-11-28, NFR-09 kit done (#118, #119).) (v0.9: 2026-11-27, D-14 done (#116).) (v0.8: 2026-11-27, F-12 done (#113, #114).) (v0.7: 2026-11-27, F-11 phase 2 done (#111).) (v0.6: 2026-11-27, `staging/sprint-3` created; D-09 done (#109).) (v0.5: 2026-11-26, D2 (#87): `v0.6.0` (`6464f87`) released on `main` and verified; F-11 phase 1 released.) (v0.4: 2026-11-26, `v0.5.0` released and accepted; F-11 phase 1 integrated; remaining work updated.) (v0.3: 2026-11-25, actual Sprint 2/3 ownership, release path (DEC-15) and the remaining-work plan to 13 December.) (v0.2: 2026-11-04, D1 Part D, Issue #4, PR #30 review.)

Scope follows the [feature catalogue](../features.md), [SRS](../srs.md) and [traceability matrix](../traceability.md). Completion outcomes are acceptance targets, not delivery claims.

| Sprint | Goal and feature IDs | Dependencies and sequencing | Completion outcome |
| --- | --- | --- | --- |
| 1 | Deliver the first complete supervised coursework flow. **F-01** auth; **F-02** authorization; **F-03** data/seed and team views; **F-04** milestone create/view; **F-05** submit/view; **F-06** version-linked feedback. | Scaffold #5 → F-03.1 → integrated F-01 → F-02. After F-02, F-03.2 and F-04 can proceed separately; F-04 → F-05 → F-06. | Seeded roles sign in, see only permitted teams, and complete create milestone → submit once → record/read feedback. Verify boundary and cross-team denial tests, plus loading/empty/error states. |
| 2 | Manage teams and coursework beyond the initial submission. **F-07** team management; **F-08** milestone lifecycle; **F-09** versioned resubmission; **F-10** grades/release. | F-07 needs F-02/F-03.2; F-08 needs F-04; F-09 needs F-05/F-06/F-08; F-10 needs F-02/F-04. Coordinate Lab 5 deployment work with this sprint. | Supervisors manage assigned teams and milestone windows; revisions preserve prior submissions and feedback; students see grades only after release. Verify release and deployment separately. |
| 3 | Make course progress visible and exportable. **F-11** student board; **F-12** supervisor overview/filters; **F-13** CSV export. | F-11 and F-12 need F-06/F-09/F-10; F-13 depends on F-12 and must reuse its authorization scope. | Students see their team's progress and released grades; supervisors filter and export only their assigned teams. Verify CSV/filter parity, UI state consistency and documented performance targets. |

## Why Sprint 1 stops at the first feedback

The sprint proves the full Student–Supervisor interaction with the smallest useful workflow. F-03.1 seeds team and supervision relationships rather than providing administration screens; F-03.2 exposes them after F-02, avoiding a dependency cycle. F-04 provides milestone creation and visibility, F-05 accepts one submission per team/milestone through the server-enforced deadline, and F-06 returns feedback tied to that submission version. Team editing, late windows, revisions, grades and reporting are deferred so the team can verify identity, ownership and persistence first.

## Allocation and checkpoints

| Sprint | Feature ownership | Checkpoint |
| --- | --- | --- |
| 1 | @Nuggetkub: F-01, F-05. @Earth2509: F-03 (both increments), F-04, F-06. Pair: F-02. | D1 — 8 Nov 2026 |
| 2 | **Confirmed:** @Earth2509 owns F-07 and F-10; @Nuggetkub owns F-08 and F-09. Each reviews the other's PRs. | D2 — 29 Nov 2026 |
| 3 | **Confirmed:** @Nuggetkub owns F-11 (moved from @Earth2509 to balance D2, #84) and F-12; @Earth2509 owns F-13. | Progress at D2 — 29 Nov 2026; complete by 13 Dec 2026 |

If D1 runs short, prioritize the tested path on `main`: sign in with the correct role, enforce cross-team denial, view the team, create/view a milestone, persist a submission within its deadline and record/read version-linked feedback (AC-03.3/03.6, AC-04.1/04.3, AC-05.1/05.3/05.5, AC-06.1/06.3/06.4). Do not waive authorization or persistence checks; report any unfinished acceptance criteria rather than declaring Sprint 1 complete.

## Evidence and release gates

For each feature, record the contract, test cases, implementation evidence and peer review. Integrate feature PRs into the matching `staging/sprint-N` branch, run the applicable regression suite and record reviewer/UAT findings, then release to `main` through a reviewed PR and tag per [DEC-11](../decisions.md). Distinguish work integrated to staging from work released on main. Update issue/project status only when its actual gate has been reached.

**Release path for D2 (DEC-15):** Sprint 2 is released from `staging/sprint-2` as `v0.5.0`. F-11 phase 1 then goes into `staging/sprint-2` and is released as the D2 candidate `v0.6.0`. After that, `staging/sprint-3` is created for the rest of Sprint 3. It was created on 27 Nov from `staging/sprint-2` `3e17c25`, not from `main`: that commit is `main` plus the reviewed D2 documents (#108), with the same code as `v0.6.0` ([#87 comment](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/87#issuecomment-7211467410)).

## Remaining work to 13 December

Status date: 2 Dec 2026, `main` `6464f87` (`v0.6.0`), `staging/sprint-3` `9789a80` (after #128 and #127). NFR-09, every deployed check and the UAT re-tests need `v1.0.0` deployed, so the release comes first (6 Dec) and they follow it, with 10–11 Dec left for any fix. Exams run 1–11 Dec, so the product work is front-loaded: Sprint 2 ships before D2, and the remaining Sprint 3 features finish in the first days of December, leaving the last days for verification, UAT re-tests, the video and the release. **Dates confirmed by @Earth2509 in the [#127 review](https://github.com/Nuggetkub/cpe334-course-project-management-system/pull/127#pullrequestreview-6132992863):** D-17 by 4 Dec, code freeze on 5 Dec once its conditions are met, and the `v1.0.0` release on 6 Dec. The UAT session time is still to be agreed with the partner.

| Feature or defect | Current status | Remaining action | Owner and target |
| --- | --- | --- | --- |
| F-10 grades (#83) | **Done**: server #98, Grade UI and v0.5 release rule #101; released in `v0.5.0` | None | @Nuggetkub (UI); review @Earth2509; done 25 Nov |
| R-01 single-course preflight | **Done** 25 Nov: live count is 1 | None | @Nuggetkub; done |
| D-10 TEST-02.1 registry | **Done**: F-08/F-09 (#100), F-11 (`c24db4b` in #94) | None | @Nuggetkub; done 26 Nov |
| `v0.5.0` Sprint 2 release (#87) | **Done** 26 Nov: #103 → `2fde19e`, revision `cpms-00009-2jg`; deployed checks 13/13 PASS ([#87](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/87#issuecomment-7192705886)); synced back (#104) | None | @Nuggetkub (PR, checks), @Earth2509 (review, merge); done 26 Nov |
| F-11 phase 1 (#84, PR #94) | **Done** 26 Nov: released in `v0.6.0`, deployed checks D6 7/7 PASS | None; #84 stays open for phase 2 | @Nuggetkub; review @Earth2509; done |
| `v0.6.0` D2 candidate | **Done** 26 Nov: #106 → `6464f87`, revision `cpms-00010-6vv`, tag `v0.6.0`; sync back (#107) | None: `staging/sprint-3` created 27 Nov from `3e17c25` | @Nuggetkub; review @Earth2509; done 27 Nov |
| D2 PDF | Documents current; demos captured on `v0.5.0` (D5) and `v0.6.0` (D6) | Build the PDF, teammate review, submit on LEB2 | @Nuggetkub; review @Earth2509; 29 Nov |
| D-11 flaky sign-in wait (TEST-05.1e) | **Done** 25 Nov (#102); F-10 and F-11 specs switched (#101, #94) | None | @Nuggetkub; done |
| D-14 Manage milestone panel layout (Minor) | **Done** 27 Nov: #116 → `0f87e20` (integrated; R-116) | Deployed re-check with `v1.0.0` | @Nuggetkub; review @Earth2509; done 27 Nov |
| D-09 CI secret scan (NFR-12) | **Done** 27 Nov: #109 → `1544ca0` (integrated); seeded fake secrets fail the scan | Reaches `main` in `v1.0.0` | @Nuggetkub; review @Earth2509; done 27 Nov |
| F-11 phase 2, AC-11.3 | **Done** 27 Nov: #111 → `8bb3f3c` (integrated; R-111) | Deployed check with `v1.0.0` | @Nuggetkub; review @Earth2509; done 27 Nov |
| F-12 overview and filters (#85) | **Done** 27 Nov: API #113 → `b654dde`, UI #114 → `793250e` (integrated; R-113, R-114) | AC-12.4 timing and the deployed check with `v1.0.0` | @Nuggetkub; review @Earth2509; done 27 Nov |
| F-13 CSV export (#86) | **Done** 29 Nov: #122 → `ee88cb4` (integrated; R-122) | Deployed check with `v1.0.0`; UAT-13 for the re-test | @Earth2509; review @Nuggetkub; done 29 Nov |
| D-15 `.env.example` gap (NFR-12) | **Done** 29 Nov: #121 → `a68c8f6` (integrated; R-121). Found by the 28 Nov manual TEST-SR2.1 re-run; the fix is verified by TEST-SR2.1u and CI, not by a second manual run | Reaches `main` in `v1.0.0` | @Nuggetkub; review @Earth2509; done 29 Nov |
| UAT Student account (F-03.1 v0.3) | **Done** 29 Nov: #124 → `4fd0b48` (integrated; R-124). `uat.student@example.test` starts with no team; the seed leaves its membership alone | After the `v1.0.0` deploy, confirm it appears as available before UAT-07 | @Nuggetkub; review @Earth2509; done 29 Nov |
| CR-02 Sign in release marker removed | **Done** 29 Nov: #125 → `ac8f333` (integrated; R-125) | Deployed check with `v1.0.0` | @Nuggetkub; review @Earth2509; done 29 Nov |
| D-16 TEST-10.3bi (b) probe timing (test only) | **Done** 2 Dec: #128 → `8439d42` (integrated; R-128). Cause confirmed: a stale activity snapshot in the probe | Reaches `main` in `v1.0.0` | @Nuggetkub; review @Earth2509; done 2 Dec |
| D-17 F-13 download UI (Minor) | **Open**: from the #122 review | Abort the pending download and clear the alert when the filters change, or record a decision to accept it | @Earth2509; review @Nuggetkub; 4 Dec (gates the code freeze) |
| Final release `v1.0.0` | — | Code freeze (5 Dec) once the D-16 fix is merged and D-17 is either fixed and merged or explicitly accepted for this release, with the decision recorded in the change register. Before the deploy, record the ID and relevant state of an existing synthetic record for NFR-07. Release PR from `staging/sprint-3`, regression, tag, deploy | @Nuggetkub; review @Earth2509; 6 Dec |
| Deployed checks on `v1.0.0` | — | F-11 phase 2, F-12, F-13, D-14, CR-02, the UAT Student account appearing as available (before UAT-07), and NFR-07: read back the same synthetic record recorded before the deploy | @Nuggetkub; review @Earth2509; 7 Dec |
| NFR-09 performance (AC-12.4) | Kit **done** 28 Nov: contract #118, seed and timing script #119 → `b0aebe3` (R-119). Not measured yet | After `v1.0.0` is deployed: the perf seed once from Cloud Shell, then `npm run perf:nfr09` (TEST-12.4p); the report on #87 with method, revision and date | @Nuggetkub; 7 Dec |
| SR-01 audit (NFR-10), NFR-08 walkthrough | Planned | E2E audit of every form and list; timed fresh-clone walkthrough by the teammate, both on `v1.0.0` | @Earth2509; 7–8 Dec |
| UAT re-tests | Sprint 1 accepted (`v0.3.0`). Cases UAT-07 to UAT-14 drafted: [uat-retest-cases.md](sprint-3/uat-retest-cases.md) | Agree re-test cases for the Sprint 2/3 journeys with the UAT partner (proposed 8 Dec, 9 Dec fallback); run them on the deployed `v1.0.0` (session date and time to agree with the partner); record results and decisions | Both; 8–9 Dec |
| Fix window | — | A defect found by the checks, NFR-09, SR-01 or UAT goes through the same gates into `v1.0.1`; if none is found, no further release | @Nuggetkub; review @Earth2509; 10–11 Dec |
| Final video and submission | — | Record the demo video (length per the open question in SRS §8), final PDF | Both; 12 Dec (deadline 13 Dec) |

Every item keeps the same gates as before: contract before tests, tests before code (RED then GREEN), teammate review, CI, staging, a reviewed release and a deployed check. A Sprint 2 feature is never moved to Sprint 3 to make the sprint look complete; if F-10 slips past D2, D2 reports Sprint 2 as incomplete.
