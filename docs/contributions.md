# Contribution Table

## Sprint 1

Sprint 1, up to release `v0.1.0` (`d8bbb4d`). Each PR was approved by the student who did not author it; authors never approved their own work. Commits on `main` up to `v0.1.0`: 59 by @Nuggetkub, and 25 authored plus 15 merge commits by @Earth2509 (git name "Pattharapon Kijjanukij").

| Date | Item (Issue/PR/doc) | 67070501046 (@Nuggetkub) | 67070501069 (@Earth2509) |
|---|---|---|---|
| 2026-11-03 | Repository, branch protection, templates, board setup | Author | Reviewer |
| 2026-11-03 | PR #14 SRS baseline (Part A) | Author | Reviewer (approved) |
| 2026-11-03 | PR #25 / Issue #5 app scaffold (client, server, Prisma, E2E) | Author | Reviewer (approved) |
| 2026-11-03 | PR #26 / Issue #2 feature inventory and traceability (Part B) | Author | Reviewer (approved after two review rounds) |
| 2026-11-04 | PR #30 System-Level SDS and three-sprint plan (Parts C, D) | Reviewer (approved) | Author |
| 2026-11-04 | PR #27 / Issue #6 F-01 authentication and session | Author | Reviewer (approved; found the 72-byte bcrypt limit gap) |
| 2026-11-04 | PR #29 / Issue #7 F-02 role and ownership authorization | Author | Reviewer (approved; asked for malformed-JSON check order) |
| 2026-11-04 | PR #28 / Issue #8 F-03.1 course and team data, demo seed | Reviewer (approved) | Author |
| 2026-11-05 | PR #32, #34 / Issue #8 F-03.2 protected team views | Reviewer (approved; found the session-expiry gap, AC-01.10) | Author |
| 2026-11-05 | PR #33 F-01 session expiry (AC-01.10) | Author | Reviewer (approved; found the stale-401 bug, fixed with TEST-01.10c) |
| 2026-11-05 | PR #35 / Issue #9 F-04 milestones | Reviewer (approved; reproduced the API red run at `dd83ca1`) | Author (Codex-assisted) |
| 2026-11-05 | PR #31, #36 / Issue #10 F-05 submissions | Author | Reviewer (approved; DoD wording finding) |
| 2026-11-06 | PR #37 / Issue #11 F-06 feedback (taken over from @Earth2509, see Issue #11) | Author | Reviewer (approved and merged) |
| 2026-11-06 | PR #38 / Issue #16 Lab 5 cloud-readiness audit | Reviewer (requested a README table fix, then approved) | Author |
| 2026-11-06 | PR #39 release `v0.1.0`; PR #40 staging sync | Author (regression run, release PR) | Reviewer (approved, merged, tagged `v0.1.0`) |
| 2026-11-06 | Issue #12 D1 evidence (Part F, this PDF) | Author | Reviewer |

## Labs 5–7, Sprint 2 and Sprint 3

7 November to 11 December, up to release `v1.0.0` (`c8bc768`) and the staging fixes after it. Up to #142 (11 Dec) there are 100 merged PRs in total, 80 by @Nuggetkub and 20 by @Earth2509. @Earth2509 gave 79 approvals and @Nuggetkub 20, and nobody approved a PR they opened; #143, below, is the one co-authored case. #69 (the Lab 6 controlled-defect exercise build) was merged without its own approval; its commit came in through #71, which @Earth2509 approved. #143 (D-19) is co-authored: @Nuggetkub opened it with @Earth2509's patch. @Earth2509 reviewed it and agreed the fix is sound, but did not approve it, because the DoD says authors never approve their own work; @Nuggetkub verified it independently (RED on `d92844f`, GREEN on `2b45e7e`). It was not merged before 13 Dec. On 16 Dec @Earth2509 approved and merged it (`2e4a6c1`) and [recorded on the PR](https://github.com/Nuggetkub/cpe334-course-project-management-system/pull/143#issuecomment-7766430841) that his approval, as co-author, is not an independent review; the independent check is @Nuggetkub's RED/GREEN run. It is not counted as an independently approved PR. The PR count is uneven because @Nuggetkub wrote most of the documentation and register PRs, while @Earth2509 owned features, the CI and deploy workflow, and reviewed almost every PR.

| Date | Item (Issue/PR/doc) | @Nuggetkub | @Earth2509 |
|---|---|---|---|
| 2026-11-07 to 13 | PR #45 Docker (#17); #46, #47 deploy scripts and `v0.2.0` (#19) | Author | Reviewer (approved) |
| 2026-11-13 | PR #49, #50 Lab 5 CI gates (#18) | Reviewer (approved) | Author |
| 2026-11-14 | PR #53, #56 deploy workflow, running commit, second automatic deploy (#21) | Author; ran the GCP Console steps | Reviewer (approved) |
| 2026-11-14 to 15 | PR #54, #55, #57 automatic deployment to `main`, C-06 release marker, rollback records (#21) | Reviewer (approved) | Author |
| 2026-11-15 to 22 | PR #65, #67, #68, #72 Lab 6 UAT cases, StudyTrack results, Part D exercise; #69, #71 controlled defect and fix (#70) | Author; executed ST-UAT-01 and 03 | Reviewer (approved); executed ST-UAT-02 and 04 |
| 2026-11-16 | PR #66 Lab 6 execution and triage registers (#61, #62) | Reviewer (approved) | Author |
| 2026-11-24 | PR #74, #75, #76, #79, #77 Lab 7 CR-01 and `v0.4.0` (#73) | Author | Reviewer (approved; CR-01 test plan finding on #74; flagged the "Update branch" risk on #78) |
| 2026-11-24 to 26 | PR #88, #90 F-08 (#81); #89, #92 F-09 (#82); #93 F-11/F-12 contracts; #94 F-11 phase 1 (#84) | Author | Reviewer (approved) |
| 2026-11-25 | PR #91, #95 F-07 team management (#80) | Reviewer (approved) | Author |
| 2026-11-25 | PR #96 F-10 contract, #98 grade API (#83) | Reviewer (approved) | Author |
| 2026-11-25 | PR #101 F-10 Grade section (#83) | Author | Reviewer (approved; found D-12 and D-13) |
| 2026-11-25 | PR #97 F-13 contract (#86) | Reviewer (approved) | Author |
| 2026-11-25 to 26 | PR #99, #105, #108 D2 documents; #100 D-10; #102 D-11; #103, #106 releases `v0.5.0` and `v0.6.0`; #104, #107 syncs | Author | Reviewer (approved) |
| 2026-11-27 to 28 | PR #109, #110 D-09 secret scan; #111, #112 F-11 phase 2; #113 to #115 F-12 (#85); #116, #117 D-14; #118 to #120 NFR-09 kit | Author | Reviewer (approved) |
| 2026-11-29 | PR #122 F-13 CSV export (#86) | Reviewer (approved; found D-17) | Author |
| 2026-11-29 to 12-02 | PR #121 D-15, #124 UAT Student, #125 CR-02, #128 D-16; documents #123, #126, #127, #129, #130 | Author | Reviewer (approved) |
| 2026-12-02 | PR #131 D-17 fix | Reviewer (approved; ran the RED) | Author |
| 2026-12-03 to 04 | PR #132 documents, #133 Final release `v1.0.0`; Final UAT with StudyTrack and #134 results | Author (release PR, UAT coordination) | Reviewer (approved; narrowed the #132 evidence; reviewed the UAT cases and results) |
| 2026-12-09 | Final demo video | Co-presenter | Co-presenter |
| 2026-12-10 | PR #136 CR-03 record (#135); #137, #138 deployed checks, DF-07, API-01 to API-04, NFR-09 measurement | Author; ran DF-07, the API checks and the perf seed and timing | Raised CR-03; reviewer (approved; narrowed the #137 evidence) |
| 2026-12-10 | PR #140 sync of `v1.0.0` into `staging/sprint-3` | Reviewer (approved, merged) | Author |
| 2026-12-10 | PR #141 SDS v0.8 | Author | Reviewer (approved and merged; corrected the F-12 snapshot wording) |
| 2026-12-10 to 11 | SR-01 audit on `v1.0.0`; NFR-08 walkthroughs, the D-18 and D-19 diagnosis and the D-19 patch | Fixed D-18 (#142); opened #143 with the D-19 patch and verified it (co-authored; merged 16 Dec, see above) | Author of the audit, walkthroughs, diagnosis and patch; reviewer of #142 (asked for the CI guard) |
| 2026-12-13 to 16 | PR #147 CR-03 UI polish (#135); #143 D-19 merged; NFR-08 walkthrough on staging `fd0db1c`; release PR #148 (`v1.1.0`, released 17 Dec as `c05c5ec`) | Reviewer of #147 (390 px and keyboard check on `02bab71`; approved) | Author of #147 and #148; ran the NFR-08 walkthrough (PASS, 7:09.17); approved and merged #143 as co-author (not an independent review) |
| 2026-12-17 to 29 | PR #151 CR-04 README (#150); #152 sync of `v1.1.0` into staging; #153, #156 documents; #155 CR-05 UI refresh (#154); release PR #157 (`v1.2.0`), held until grading ended | Author of #152, #153 and #156; reviewer of #151 (approved), #155 (approved after a local regression and layout check; merged) and #157 (local regression on `98cca7e`; approved 29 Dec) | Author of #151, #155 and #157; ran the R-S10 walkthrough; reviewer of #152, #153 and #156 (approved, merged); merged #157, created the `v1.2.0` release and smoke-tested the deployed app |
| 2026-11-25 to 12-11 | Issue #87 D2 and Final evidence; D2 and Final PDFs | Author | Reviewer |
