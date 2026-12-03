# StudyTrack testing CPMS: Final re-test results

**Direction:** StudyTrack (@auto4496, @Datakung) tests **CPMS**. The other direction, CPMS testing StudyTrack in Lab 6, is in [`docs/labs/lab06/uat-results.md`](../../labs/lab06/uat-results.md).

**Cases:** [uat-retest-cases.md](uat-retest-cases.md) (UAT-07 to UAT-14).

## 1. Target release

| Item | Value |
| --- | --- |
| Release | Tag `v1.0.0`, commit `c8bc768b69c110ca9a6043f2a8ae42728be87164` (#133; deploy run [47093893588](https://github.com/Nuggetkub/cpe334-course-project-management-system/actions/runs/47093893588)) |
| Cloud Run revision | `cpms-00011-v5m` (100 % of traffic) |
| Version check | `/api/health` `commit`, read by the tester at the start of each part |
| How it was run | @auto4496 signed in to the CPMS demo accounts and ran the cases with an AI browser agent (OpenAI Codex), which operated the browser and recorded the observations; @auto4496 sent the report. We asked @auto4496 on 3 Dec to confirm that he checked each step himself and to do the same in part 2. **Confirmed:** on 4 Dec, @auto4496 confirmed on Discord that he checked each step of part 1 himself. Part 2 is recorded the same way when it runs. Recorded here so the method is visible. The tester's report is summarised below; the full report is kept by both teams |
| Session | Split, because UAT-09 to UAT-13 need the prep milestones to be past due. **Part 1:** Thu 3 Dec 2026, about 18:40–19:21 ICT: UAT-07, UAT-08, UAT-14. **Part 2:** Fri 4 Dec 2026, from 20:00 ICT (T): UAT-09 → 10 → 11 → 12 → 13 |
| Prep milestones | `UAT-PREP-09 Late report` = [`/milestones/17`](https://cpms-2ww7lkzxja-as.a.run.app/milestones/17), `UAT-PREP-12 Missing report` = [`/milestones/18`](https://cpms-2ww7lkzxja-as.a.run.app/milestones/18), created by @Nuggetkub on 3 Dec before 18:40 ICT (more than T − 25 h). Both due 4 Dec, 19:00 ICT (T − 1 h). Deviation: `UAT-PREP-09`'s late window ends **5 Dec, 20:01 ICT**, not T + 4 h (5 Dec, 00:00) as in §2 of the cases. It is longer than planned, so at T the milestone is still past due and in its late window, which is what UAT-09, UAT-11 and UAT-12 need. It was left unchanged after the tester had read it. `UAT-PREP-12` has no late window. On 3 Dec, the tester read both as open and Not submitted (read-only) |

## 2. Case register

One row per execution. A re-run after a fix gets a new row (`-2`); it never overwrites a failure.

| Execution | Case | Tester (StudyTrack) | Date and time (ICT) | `/api/health` commit | Result | Evidence | Finding |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ST-UAT-07-1 | UAT-07 | @auto4496 | 3 Dec, 18:40–19:21 | `c8bc768` | **PASS** | StudyTrack report, 3 Dec (sections UAT-07, UAT-08, UAT-14). Fixture `UAT-ST-07 Team` = [team 4](https://cpms-2ww7lkzxja-as.a.run.app/teams/4/manage). Step 1: creating the team opened "Manage UAT-ST-07 Team" with no members, and the team appeared in SUP-A's team selector. Step 2: UAT Student found by search and added; shown under Members and no longer offered as available. Step 3: removed with Confirm removal; Members empty again and UAT Student offered as available. Step 4: removing Demo Student 1 (STU-A1, submitter of the milestone 4 proposal) from Demo Team A was refused with "This student has submitted work for this team."; still a member. Step 5: SUP-B opening team 4's management link sees "Team not found." | None |
| ST-UAT-08-1 | UAT-08 | @auto4496 | 3 Dec, 18:40–19:21 | `c8bc768` | **PASS** | StudyTrack report, 3 Dec (sections UAT-07, UAT-08, UAT-14). Fixture [milestone 19](https://cpms-2ww7lkzxja-as.a.run.app/milestones/19). Step 1: `UAT-ST-08 Design` created due 6 Dec, 18:00 ICT; labels above their fields (D-14 deployed re-check). Step 2: title changed to `UAT-ST-08 Design v2` with a new description; "Milestone updated." and the new values shown. Step 3: moving the due date to 5 Dec refused with "The new due date must be later than the current one.", 6 Dec kept; extension to 7 Dec saved. Step 4: late window end 8 Dec, 18:00 saved and shown; Remove late window and Save changes cleared it; still empty after reload. Step 5: "Milestone closed.", "Window: Closed", "This milestone is closed." Step 6: STU-A1 sees "This milestone is closed." and no submit form; no delete action on the milestone screens inspected | None |
| ST-UAT-09-1 | UAT-09 | | | | Not run | | |
| ST-UAT-10-1 | UAT-10 | | | | Not run | | |
| ST-UAT-11-1 | UAT-11 | | | | Not run | | |
| ST-UAT-12-1 | UAT-12 | | | | Not run | | |
| ST-UAT-13-1 | UAT-13 | | | | Not run | | |
| ST-UAT-14-1 | UAT-14 | @auto4496 | 3 Dec, 18:40–19:21 | `c8bc768` | **PASS** | StudyTrack report, 3 Dec (sections UAT-07, UAT-08, UAT-14). Fixture [milestone 20](https://cpms-2ww7lkzxja-as.a.run.app/milestones/20), due 5 Dec 18:00 ICT. UAT-01 steps 1–2: SUP-A created `UAT-ST-14-01` (Window: Open, Not submitted). Steps 3–4: STU-A1 submitted `Team A proposal`; Version 1 by Demo Student 1, Submitted; Submit a new version offered (F-09). Steps 5–6: SUP-A saw it with "No feedback yet." and added feedback ("Feedback added."). Step 7: STU-A2 sees the submission and feedback, no Add feedback. UAT-04 steps 1–2: STU-B1 sees Demo Team B only, no Team A members or emails. Steps 3–5: STU-B1 gets the same "Milestone not found." for milestone 20 and 999999, "You do not have permission to view this page." for My teams, and no Create milestone. Step 6: SUP-B sees Demo Team B only and "Milestone not found." for milestone 20. Step 7: after these checks, STU-A1 reloaded milestone 20 and still saw Version 1 and the same feedback. Deviation: UAT-04 reused milestone 20 (`UAT-ST-14-01`) instead of a separate `UAT-ST-14-04`, so the access checks ran against a real submission and feedback | None |

## 3. Findings and decisions

None from part 1 (3 Dec): UAT-07, UAT-08 and UAT-14 passed with no findings. A failed step gets a GitHub issue labelled `uat` (or a Discord report copied here) with the case, step, expected and actual result and a screenshot. Each finding is triaged into the [change register](../../changes.md).
