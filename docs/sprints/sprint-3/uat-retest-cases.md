# CPMS Final UAT re-test cases: Sprint 2 and 3 journeys

Product Team: Section 6, "ไม่ไหวแล้วพี่จ๋า" (@Nuggetkub, @Earth2509)
UAT Team: StudyTrack (Theme 8, https://github.com/auto4496/studytrack; @auto4496, @Datakung)

| Version | Date | Author | Reviewer | Change |
| --- | --- | --- | --- | --- |
| 0.1 | 2026-12-02 | @Nuggetkub | @Earth2509 | Re-test cases UAT-07 to UAT-14 for agreement with the UAT partner (drafted 28 Nov; UAT-13 added 2 Dec after F-13 was integrated, #122). Q1, Q3, Q4 and Q5 settled; Q2 (session time) open. #130 review: fixtures created by T − 25 h; UAT-08, 09 and 10 steps match the UI; results in a separate "StudyTrack testing CPMS" file; no student IDs |
| 0.2 | 2026-12-03 | @Nuggetkub | @Earth2509 | #132 review: UAT-13 is a general CSV export check; D-17's two behaviours are covered by TEST-13.5c, not by these steps |
| 0.3 | 2026-12-04 | @Nuggetkub | @Earth2509 | #134 review: Q2 settled as a split session; part 1 run on 3 Dec; part 2 scheduled for 4 Dec, 20:00 ICT (T) and run 20:20–20:56 ICT |

Status: **agreed with the UAT partner and run** (after @Earth2509's review). Session on `v1.0.0`, split (Q2): part 1 run Thu 3 Dec, 18:40–19:21 ICT; part 2 scheduled for Fri 4 Dec, 20:00 ICT and run 20:20–20:56 ICT. Results: [uat-retest-results.md](uat-retest-results.md) (see the [plan](../plan.md#remaining-work-to-13-december)). The format follows the Sprint 1 plan ([`docs/labs/lab06/uat-cases.md`](../../labs/lab06/uat-cases.md)): the same accounts, the same `UAT-ST-<case ID>` title prefix, and "record what you see, not what is expected".

## 1. Handoff changes from Sprint 1

| Item | Value |
| --- | --- |
| Release under test | Tag `v1.0.0`, commit and Cloud Run revision **filled in at handoff**. Check `/api/health` `commit` first, as before |
| Scope | Sprint 2 and 3: F-07 team management, F-08 milestone lifecycle, F-09 resubmission and late window, F-10 grades and release, F-11 Student progress board, F-12 Supervisor overview and filters, F-13 CSV export. Plus a short Sprint 1 regression (UAT-14) |
| Not in scope | Deleting milestones, teams or submissions (BR-14: no delete); notifications; admin or course management; performance (NFR-09 is measured separately, TEST-12.4p) |
| Accounts | As in Sprint 1 (SUP-A, SUP-B, STU-A1, STU-A2, STU-B1, STU-B2), plus **STU-UAT** = `uat.student@example.test`, a Student with no team for UAT-07 (Q1). STU-UAT uses the Student password. The passwords are sent privately again |
| Data | Earlier UAT and check data stays. Leave milestones you didn't create alone. Nothing can be deleted, so a rerun uses a new suffix (`-r2`) |
| Preparation by us | @Nuggetkub creates one milestone per prepared case (see §2) **by T − 25 h**, preferably earlier. BR-05 needs a new milestone's due date to be at least 24 hours after it is created, and the due date is T − 1 h, so creating at T − 24 h would be rejected |

## 2. Preparation (by the Product Team, before the session)

Create these in **Demo Team A** as SUP-A **by T − 25 h** (T = session start, ICT), preferably earlier to leave a buffer. The same rule applies if the session moves:

| Milestone | Due | Late window end | Used by |
| --- | --- | --- | --- |
| `UAT-PREP-09 Late report` | T − 1 h | T + 4 h | UAT-09 |
| `UAT-PREP-12 Missing report` | T − 1 h | none | UAT-12 (a Missing row) |

We record the IDs and send them with the handoff. The cases don't depend on anything else we create.

## 3. Cases

### UAT-07: Team management
- **Covers:** F-07 (FR-07, BR-04, BR-16, NFR-10)
- **Roles:** SUP-A, STU-UAT, STU-A1
- **Steps and expected results:**
  1. As SUP-A, open **My teams**, enter Team name `UAT-ST-07 Team`, select **Create team**. → The team appears in the list, with SUP-A as its Supervisor.
  2. Open the team. Under **Add a student**, search for `UAT Student`, choose them under **Available student**, select **Add student**. → They appear under **Members** and are no longer offered as available.
  3. Remove that Student and select **Confirm removal**. → They leave **Members** and are offered as available again.
  4. Open **Demo Team A** and try to remove STU-A1. → The removal is refused with "This student has submitted work for this team." STU-A1 stays a member.
  5. As SUP-B, open `/teams/<UAT-ST-07 Team id>/manage` directly. → "Team not found." (or no access); SUP-B can't see or change it.

### UAT-08: Milestone lifecycle (edit, extend, late window, close)
- **Covers:** F-08 (FR-10, FR-11, FR-12, BR-05, BR-11, BR-12, BR-13, BR-14; D-14 layout re-check)
- **Roles:** SUP-A, STU-A1
- **Steps and expected results:**
  1. As SUP-A, create `UAT-ST-08 Design` due in 3 days at 18:00. Open it. → **Manage milestone** shows each label above its field (D-14).
  2. Change the title to `UAT-ST-08 Design v2` and the description, then **Save changes**. → "Milestone updated." with the new values.
  3. Try to move the due date one day **earlier**. → It is refused with a message; the old due date stays. Then move it one day **later**. → Saved.
  4. Set a late window end one day after the due date and save. → Saved, and the window end is shown. Select **Remove late window**, then **Save changes**. → "Milestone updated." and no late window is shown. Reload the page. → Still no late window.
  5. Select **Close milestone** and confirm "Close this milestone? Students can no longer submit." → "Milestone closed." / "This milestone is closed."
  6. As STU-A1, open it. → "This milestone is closed." and no submit form. There is no delete action anywhere (BR-14).

### UAT-09: Resubmission, version history and the late window
- **Covers:** F-09 (FR-15, FR-16, FR-17, BR-08, BR-10, BR-12)
- **Roles:** STU-A1, STU-A2, SUP-A
- **Precondition:** `UAT-PREP-09 Late report` (§2): past due, late window still open.
- **Steps and expected results:**
  1. As STU-A1, open it. → "Submissions now are marked Late." The form says **Submit work**.
  2. Submit title `UAT-ST-09 v1`, link `https://example.com/uat-09-v1`. → Version 1 is shown and marked **Late**; the team status is Late.
  3. As SUP-A, add feedback `UAT-09 feedback on v1`. → "Feedback added." on version 1.
  4. As STU-A2, open it. → The form now says **Submit a new version**. Submit `UAT-ST-09 v2`, `https://example.com/uat-09-v2`. → Version 2 is the latest, marked Late. Under **Earlier versions**, version 1 is listed with its feedback.
  5. As SUP-A, open it. → Version 2 shows "No feedback yet"; the v1 feedback stays on v1 (BR-10).

### UAT-10: Grades and release
- **Covers:** F-10 (FR-20, FR-21, BR-01, BR-15)
- **Roles:** SUP-A, SUP-B, STU-A1
- **Precondition:** UAT-09's milestone.
- **Steps and expected results:**
  1. As SUP-A, under **Grade**, enter `101`, then **Save draft**. → "Enter a whole number from 0 to 100." Nothing is saved.
  2. Enter `70`, then **Save draft**. → "Draft saved." The grade shows "Not released yet".
  3. As STU-A1, open the milestone. → No score is shown ("Not released yet").
  4. As SUP-A, select **Release grade** and accept the confirmation ("Release 70 / 100 to the team? Students will see this score."). → "Grade released." and "Published: 70 / 100". As STU-A1 → **70** is shown. Check this before step 5: UAT-13 depends on the published 70.
  5. As SUP-A, save a new draft `85` without releasing. As STU-A1 → still **70** (the new draft stays private).
  6. As SUP-B, open the milestone URL directly. → "Milestone not found." No grade is visible.

### UAT-11: Student progress board
- **Covers:** F-11 phases 1 and 2 (FR-22)
- **Roles:** STU-A1, STU-B1
- **Steps and expected results:**
  1. As STU-A1, open **Progress**. → One row per Team A milestone, with window (Open, Late window or Closed), team status (Not submitted, Overdue, Submitted or Late), latest version and feedback status. `UAT-PREP-09` shows Late, version 2, Awaiting feedback. The released grade **70** is shown; no draft score appears.
  2. As STU-B1, open **Progress**. → Only Team B rows. No Team A milestone or score.

### UAT-12: Supervisor overview and filters
- **Covers:** F-12 (FR-23, FR-24, BR-02, NFR-10)
- **Roles:** SUP-A, SUP-B, STU-A1
- **Steps and expected results:**
  1. As SUP-A, open **Overview**. → A table with Team, Milestone, Due (ICT), Window, Submission and Feedback, for SUP-A's teams only. `UAT-PREP-12` shows **Missing**; `UAT-PREP-09` shows Late and Awaiting feedback.
  2. Choose Team **Demo Team A** and State **Missing**. → Only Team A's Missing rows. The URL holds the filters; reloading the page keeps them.
  3. Add State **Late**. → Missing **or** Late rows. Clear the filters. → Everything again.
  4. As SUP-B, open the overview. → No Team A rows. SUP-B opens SUP-A's filtered URL from step 2. → "Team not found." with **Show all my teams**.
  5. As STU-A1, open `/overview`. → Sent back to the home page; there is no Overview link.

### UAT-13: CSV export
- **Covers:** F-13 (FR-25, BR-02, BR-15; AC-13.1 to 13.5)
- **Roles:** SUP-A, SUP-B, STU-A1
- **Precondition:** run after UAT-10 and UAT-12. `UAT-PREP-09` then has a released grade of 70 and a newer private draft of 85. Open the file in the spreadsheet app you normally use (Excel or Google Sheets), and write down which one.
- **Steps and expected results:**
  1. As SUP-A, create a milestone in **Demo Team A** due in 3 days, titled exactly `=UAT-ST-13 สรุปงาน, "บทที่ 1"`. This is the one title that doesn't start with `UAT-ST`, because the test needs the `=` first. → It is created and shown exactly as typed.
  2. Open **Overview**, choose Team **Demo Team A** and State **Late**, then select **Download CSV**. → A file named `cpms-progress.csv` downloads. While it is loading, the button can't be selected again. The filters are still applied afterwards.
  3. Open the file. → The header row has these 11 columns, in this order: `team_id`, `team_name`, `milestone_id`, `milestone_title`, `due_at_utc`, `window`, `submission_state`, `feedback_state`, `latest_version`, `grade_released`, `grade_score`. The rows are the same milestones, in the same order, as the filtered Overview (every page, not only the first). All of them are Team A rows with `submission_state` `LATE`. The `UAT-PREP-09` row shows `latest_version` 2, `grade_released` `true` and `grade_score` **70**, not the private draft 85.
  4. Change the filter to Team **Demo Team A** with no State, then download again. → Thai is readable. The step-1 title stays in one cell, with its comma and quotes. It is shown as text, not calculated or turned into an error. Some apps show the protective apostrophe in front (`'=UAT-ST-13 …`); either way is a pass. `UAT-PREP-12` shows `submission_state` `MISSING`, an empty `latest_version`, `grade_released` `false` and an empty `grade_score`. There are no email, link or feedback-text columns.
  5. Choose Team **UAT-ST-07 Team** (from UAT-07; it has no milestones), then download. → The file has the header row only, with no data rows.
  6. As SUP-B, open **Overview** with no filters and download. → Only SUP-B's teams. No Team A row (no `UAT-PREP`, `UAT-ST-09` or `UAT-ST-13` milestones).
  7. As STU-A1, look for any **Download CSV** button. → There is none (the Student has no Overview; UAT-12 step 5).
- **Not tested here (covered by automated tests):** the 10,000-row limit (TEST-13.3u) and the API error responses (TEST-13.3i). D-17's two behaviours (changing Team or State while an export is pending cancels it, and changing a filter clears the export alert) are verified by TEST-13.5c (R-131), not by these steps: a pending export can't be held open on demand on the deployed app, and the alert needs more than 10,000 milestones. If you do see an old-filter file or a stale alert after changing a filter, record it as a regression against D-17.

### UAT-14: Sprint 1 regression (short)
- **Covers:** the Sprint 1 journey and the forbidden-access checks on the new release
- **Steps:** rerun Sprint 1 **UAT-01** (milestone → submission → feedback) and **UAT-04** (forbidden role, other team's records) with titles `UAT-ST-14-01` and `UAT-ST-14-04`. Expected: as in the Sprint 1 plan, except that a second submission is now allowed (F-09 replaced BR-07).

## 4. Open questions to settle before the handoff

- **Q1: An account for UAT-07.** The only unassigned Student is `smoke.student@example.test`. The deploy's smoke test uses it, and the demo seed refuses to run while it is on a team, so the next deploy would fail. Options: (a) UAT-07 uses it and **must** end by removing it, and we check before any deploy; (b) we add a dedicated unassigned UAT Student to the demo seed before `v1.0.0` (a small reviewed change). **Chosen: (b)**, `uat.student@example.test`, in #124 (F-03.1 contract v0.3); the seed leaves its team alone, so UAT-07 can't break a deploy.
- **Q2: The session date and T.** **Settled 3 Dec: a split session.** `v1.0.0` was released on 3 Dec. StudyTrack asked to start as early as possible, but UAT-09 to UAT-13 need the §2 prep milestones to be past due, so:
  - **Part 1, run:** Thu 3 Dec, about 18:40–19:21 ICT: UAT-07, UAT-08, UAT-14 (they need no prep milestones). Results in [uat-retest-results.md](uat-retest-results.md).
  - **Part 2, run:** Fri 4 Dec, scheduled for **20:00 ICT (T)** and run **20:20–20:56 ICT**: UAT-09 → 10 → 11 → 12 → 13. T stays 20:00 for the fixture timings (T − 25 h, T − 1 h). §2 was prepared on 3 Dec before 18:40 ICT (more than T − 25 h), due 4 Dec, 19:00 ICT (T − 1 h).
  - A UAT finding is fixed on 9 Dec and re-tested by StudyTrack on 9 or 10 Dec (the Product Team is on an exam break from 5 to 8 Dec).
- **Q3: The login page label** "Lab 5 deployment demo — release 2" was on the Sign in page (a Lab 5 deploy-proof marker, pinned by `deploy-proof.test.tsx` and `e2e/auth.spec.ts`). On `v1.0.0` it may confuse UAT. **Chosen: remove it** (CR-02, #125, integrated at `ac8f333`); the deployed check comes with `v1.0.0`.
- **Q4: UAT-13.** **Written** 2 Dec by @Nuggetkub from the integrated F-13 (#122) and its contract, for @Earth2509 (the F-13 owner) to check against the UI.
- **Q5: Results format.** **Chosen:** a separate file, [`uat-retest-results.md`](uat-retest-results.md), titled **StudyTrack testing CPMS**. `docs/labs/lab06/uat-results.md` records the other direction (CPMS testing StudyTrack), so the two are kept apart. Each record names the tester, the target release, commit and Cloud Run revision, and the case ID.
