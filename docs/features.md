# Feature Inventory

**Product:** Course Project Management System · **Baseline:** [SRS v0.4](srs.md) · **Issues:** #2, #87 · **Status date:** 2026-12-11 (Final release `v1.0.0` = `main` `c8bc768`, deployed and UAT-tested; DF-07, NFR-09 and the SR-01 audit (14/14 controlled scenarios) PASS on 10 Dec; the NFR-08 walkthrough not met on `v1.0.0`; Sprint 1 accepted as `v0.3.0`, Sprint 2 as `v0.5.0`)

| Version | Date | Author | Reviewer | Change |
|---|---|---|---|---|
| 0.1 | 2026-11-03 | @Nuggetkub | @Earth2509 | Initial inventory from SRS v0.2 |
| 0.2 | 2026-11-03 | @Nuggetkub | @Earth2509 | PR #26 review: F-03 delivered as F-03.1 (data, seed) then F-03.2 (protected team views); NFR-10 allocated per feature |
| 0.3 | 2026-11-03 | @Nuggetkub | @Earth2509 | PR #26 re-review: Login and feedback form checks referenced in the UI feedback-state table |
| 0.4 | 2026-11-25 | @Nuggetkub | @Earth2509 | D2: a status column for every feature; Issues and contracts for F-08 to F-13; F-11 split into phase 1 and phase 2 (DEC-15); dependency order updated (F-12 → F-13, F-10 → F-11 phase 2) |
| 0.5 | 2026-11-27 | @Nuggetkub | @Earth2509 | F-11 phase 2 implemented and tested (#111) |
| 0.6 | 2026-11-27 | @Nuggetkub | @Earth2509 | F-12 implemented and tested (#113 API, #114 UI) |
| 0.7 | 2026-11-29 | @Nuggetkub | @Earth2509 | F-13 implemented and tested (#122) |
| 0.8 | 2026-12-03 | @Nuggetkub | @Earth2509 | D-17 resolved on `staging/sprint-3` (#131; R-131) |
| 0.9 | 2026-12-10 | @Nuggetkub | @Earth2509 | F-11 phase 2, F-12 and F-13 accepted on `v1.0.0` (deployed checks DF-03 to DF-05 and the Final UAT, 3–4 Dec) |
| 0.10 | 2026-12-10 | @Nuggetkub | @Earth2509 | F-07 to F-10 cite their Final UAT re-tests; F-12 AC-12.4 (NFR-09) PASS; SR-01 to SR-03 status brought up to `v1.0.0` (R-S7). The SR-01 audit and the NFR-08 walkthrough stay planned |
| 0.11 | 2026-12-11 | @Nuggetkub | @Earth2509 | SR-01: the audit PASS on 14/14 controlled scenarios on `v1.0.0` (R-S8), a sample; NFR-10 partly verified (the empty history has no direct check). SR-02: the NFR-08 walkthrough not met on `v1.0.0` (D-18) or staging `d92844f` (D-19); PASS for the patched candidate only |

Feature IDs are stable: a feature keeps its ID even if it moves sprint. Each feature has one GitHub
Issue and a contract in `docs/sprints/sprint-N/`, reviewed and merged before any of its tests or code.

**Status values** (D2 Part C wording):
- **Planned**: contract approved, no tests or code yet.
- **In progress**: tests or code are being written.
- **Implemented and tested**: code and tests exist and the tests ran green, on an open PR or integrated into `staging/sprint-2`. The row says which.
- **Accepted**: released on `main`, checked on the deployed app, and (for Sprint 1) accepted by the UAT team. Sprint 2 features are accepted on the release and deployed-check evidence. Sprint 2 and 3 features were re-tested by the partner team on `v1.0.0` (3–4 Dec, [UAT results](sprints/sprint-3/uat-retest-results.md)).

Statuses change only when the gate is reached; details are in the [traceability matrix](traceability.md) and the [change register](changes.md).
Cross-cutting qualities that no single feature owns are assigned to a named **system responsibility**
(`SR-xx`). The requirement-by-requirement view is in [traceability.md](traceability.md).

## Features

| ID | Feature | Description | Requirements | Depends on | Sprint | Issue / contract | Status (25 Nov) |
|---|---|---|---|---|---|---|---|
| F-01 | Authentication and session | Log in with email + password, log out, current user (`/api/auth/login`, `/logout`, `/me`); opaque Bearer token stored hashed in a DB session with 8 h expiry; role-based navigation after login | FR-01, FR-02, FR-03, FR-04, NFR-01, NFR-02, NFR-04 | F-03.1 (seeded users; can start in parallel) | 1 | #6 | **Accepted**: `v0.3.0` (StudyTrack UAT, 22 Nov); still on `v0.4.0` and `v0.5.0` (D5-02) |
| F-02 | Role and ownership authorization | Backend middleware: Student/Supervisor role checks and team/supervision ownership checks on every protected endpoint; wrong role → 403, other team's records → 404 | BR-01, BR-02, BR-03, NFR-02, NFR-03 | F-01, F-03.1 | 1 | #7 | **Accepted**: `v0.3.0` (StudyTrack UAT, 22 Nov); still on `v0.4.0` and `v0.5.0` (D5-02) |
| F-03 | Teams and seed data | Two increments under one Issue (see below). **F-03.1**: Prisma schema + migrations for users, teams, membership, supervisor assignment; idempotent seed (passwords from env). **F-03.2**: protected team views: student sees own team (or the no-team state), supervisor lists assigned teams | F-03.1: BR-04, NFR-01, NFR-12 · F-03.2: FR-05, FR-06, BR-04, NFR-10 | F-03.1: scaffold (#5) · F-03.2: F-02 | 1 | #8 | **Accepted**: `v0.3.0` (StudyTrack UAT, 22 Nov); still on `v0.4.0` and `v0.5.0` (D5-02) |
| F-04 | Milestones: create and view | Supervisor creates a milestone (title, description, due date) for a supervised team; students see their team's milestones with window and team status per SRS §4.3.1 (Sprint 1 rows) | FR-08, FR-09, BR-05, NFR-06, NFR-10 | F-01, F-02, F-03.1 | 1 | #9 | **Accepted**: `v0.3.0` (StudyTrack UAT, 22 Nov); still on `v0.4.0` and `v0.5.0` (D5-02); CR-01 in `v0.4.0` |
| F-05 | Submit milestone work | Student submits title, description and link for an open milestone; server-time deadline rule; one submission per team per milestone in Sprint 1; team members view the persisted submission | FR-13, FR-14, BR-06, BR-07, BR-09, NFR-06, NFR-10 | F-04 | 1 | #10 | **Accepted**: `v0.3.0` (StudyTrack UAT, 22 Nov); still on `v0.4.0` and `v0.5.0` (D5-02). BR-07 rule retired by F-09 in `v0.5.0` |
| F-06 | Feedback on a submission | Assigned supervisor records feedback on a specific submission version; team members read it with the version it refers to | FR-18, FR-19, BR-10, NFR-10 | F-05 | 1 | #11 | **Accepted**: `v0.3.0` (StudyTrack UAT, 22 Nov); still on `v0.4.0` and `v0.5.0` (D5-02) |
| F-07 | Team management | Supervisor creates a team (auto-assigned) and adds/removes students; removal blocked for students with authored submissions | FR-07, BR-04 (UI), BR-16, NFR-10 | F-02, F-03.2; F-08/F-09 for the shared write lock | 2 | [#80](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/80) · [contract and evidence](sprints/sprint-2/F-07-team-management.md) | **Accepted**: `v0.5.0` (D5-12, deployed checks 26 Nov). Final UAT re-test on `v1.0.0`: UAT-07 PASS (3 Dec, #134) |
| F-08 | Milestone lifecycle | Edit title/description, extend the due date, close a milestone, set a late window; Sprint 2 window rows of §4.3.1; no delete endpoint (BR-14) | FR-10, FR-11, FR-12, BR-05, BR-11, BR-12, BR-13, BR-14 | F-04 | 2 | [#81](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/81) · [contract](sprints/sprint-2/F-08-milestone-lifecycle.md) | **Accepted**: `v0.5.0` (D5-05, D5-06, deployed checks 26 Nov). Final UAT re-test on `v1.0.0`: UAT-08 PASS (3 Dec, #134) |
| F-09 | Versioned resubmission | Resubmission creates version N+1 (replaces BR-07); full version history; late-window submissions marked Late; feedback stays on its version | FR-15, FR-16, FR-17, BR-08, BR-10, BR-12 | F-05, F-06, F-08 | 2 | [#82](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/82) · [contract](sprints/sprint-2/F-09-resubmission.md) | **Accepted**: `v0.5.0` (D5-03, D5-04, deployed checks 26 Nov). Final UAT re-test on `v1.0.0`: UAT-09 PASS (4 Dec, #134) |
| F-10 | Grades and release | Assigned Supervisor saves a 0–100 draft and explicitly releases the confirmed draft; Students see only the last released score; a later draft stays private until released again | FR-20, FR-21, BR-01, BR-15 | F-02, F-04, F-08 (milestone lock) | 2 | [#83](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/83) · [contract](sprints/sprint-2/F-10-grades.md) | **Accepted**: `v0.5.0` (server #98, Grade UI and the v0.5 release rule #101; D5-07, D5-08, D5-10, D5-11, deployed checks 26 Nov). Final UAT re-test on `v1.0.0`: UAT-10 PASS (4 Dec, #134) |
| F-11 | Student progress board | Per milestone: window, team status, latest version and its feedback status. **Phase 1** shows no grade; **phase 2** adds the released grade from F-10 | FR-22 | Phase 1: F-06, F-08, F-09 · phase 2: F-10 | 3 | [#84](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/84) · [contract](sprints/sprint-3/F-11-progress-board.md) | Phase 1 **Accepted**: `v0.6.0` (#94; D6-01 to D6-05, deployed checks 26 Nov). Phase 2 (AC-11.3) **Accepted**: released in `v1.0.0` (#111; R-111, R-S6); DF-03 and UAT-11 PASS (4 Dec) |
| F-12 | Supervisor overview and filters | All supervised teams × milestones: submission state (late / submitted / missing / not due) and feedback state; filter by team and state | FR-23, FR-24, NFR-09 | F-06, F-08, F-09 | 3 | [#85](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/85) · [contract](sprints/sprint-3/F-12-supervisor-overview.md) | **Accepted**: released in `v1.0.0` (#113, #114; R-113, R-114, R-S6); DF-04 and UAT-12 PASS (4 Dec). AC-12.4 (NFR-09) PASS on that release, 10 Dec: p95 E1 62.4, E2 51.4, E3 275.4 ms (TEST-12.4p, R-S7) |
| F-13 | CSV export | Download a CSV of the F-12 rows for the current filters, with published grades only | FR-25 | F-12, F-10 | 3 | [#86](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/86) · [contract](sprints/sprint-3/F-13-csv-export.md) | **Accepted**: released in `v1.0.0` (#122, #131; R-122, R-131, R-S6); DF-05 and UAT-13 PASS (4 Dec; one UAT-13 sub-check not observed, covered by TEST-13.5c). D-17 (Minor) released in `v1.0.0` |

## System responsibilities

| ID | Responsibility | Requirements | Established | Verified | Issue | Status (25 Nov) |
|---|---|---|---|---|---|---|
| SR-01 | API error and UI feedback conventions — one JSON error shape, no stack traces or SQL; every form shows field and server errors, every list shows loading and empty states. Each feature verifies its own forms/lists (NFR-10 ACs); SR-01 owns the Sprint 3 audit of all of them | NFR-05, NFR-10 | 1 (scaffold + F-01) | Each feature's API and E2E tests (1, 2); Sprint 3 E2E audit of every form and list | #5, #6 | Per-feature checks pass (R-S2, R-94, R-114, R-122, R-131; released in `v1.0.0`, R-S6); the audit on `v1.0.0` **PASS** on 14/14 controlled scenarios (@Earth2509, 10 Dec, R-S8), a sample, not every form and list. The empty history (AC-09.8) has no direct check, so NFR-10 is partly verified |
| SR-02 | Configuration, secrets and reproducible setup — all settings from env, `.env.example`, README setup, no secrets in repo or client bundle | NFR-08, NFR-12 | 1 (scaffold #5) | Teammate walkthrough (1); Docker (2); CI secret scan (2) | #5, #16, #17 | CI secret scan on every PR and before every deploy (D-09 resolved, released in `v1.0.0`; #109); manual TEST-SR2.1 re-run 28 Nov found D-15, fixed by #121 (R-121). The NFR-08 walkthrough (@Earth2509, R-S8) **failed** on `v1.0.0` (D-18, fixed by #142) and on staging `d92844f` (D-19, fix in #143), both in the test setup; PASS in 9:30.61 for the patched candidate only. #143 (D-19) is not merged before 13 Dec, so there is no unpatched staging re-run |
| SR-03 | Delivery pipeline and cloud deployment — Docker image, CI required check on `main` + `staging/**`, Cloud Run + Cloud SQL, persistence and rollback (DEC-11, DEC-12) | NFR-07, NFR-09, NFR-11 | 2 (Lab 5) | Lab 5 evidence (2); performance script (3) | #15–#24 | Deployed `v1.0.0` (`cpms-00011-v5m`, deploy run 47093893588); required CI check on every PR; NFR-07 PASS (DF-07) and NFR-09 PASS (TEST-12.4p), both on 10 Dec (R-S7) |

## Dependency order

```
Scaffold (#5) ─► F-03.1 ─► F-01 ─► F-02 ─┬► F-03.2                       Sprint 1
                                          └► F-04 ─► F-05 ─► F-06
F-03.2 ─► F-07    F-04 ─► F-08    F-05, F-06, F-08 ─► F-09                Sprint 2
F-02, F-04, F-08 ─► F-10
F-06, F-08, F-09 ─► F-11 phase 1 · F-10 ─► F-11 phase 2                   Sprint 3
F-06, F-08, F-09 ─► F-12 ─► F-13 ◄─ F-10
```

**F-03 increments (Issue #8).** F-03.1 (schema, migrations, seed) has no feature dependency and lands
first, because F-01 needs seeded users and F-02 needs teams and assignments. F-03.2 (the FR-05/FR-06
team views) is a protected, team-scoped endpoint, so it lands only after F-01 and F-02. There is no
cycle: F-01/F-02 depend on F-03.1, and F-03.2 depends on F-02. Each increment is its own PR under #8.

F-01 can start in parallel with F-03.1 (the `User` table already exists from #5). F-02 is pair work
and lands before any team-scoped endpoint (F-03.2, F-04 onward).

## UI feedback states (NFR-10) by feature

| Sprint | Forms (field + server errors) | Lists (loading + empty) | Verified by |
|---|---|---|---|
| 1 | Login (F-01), milestone (F-04), submission (F-05), feedback (F-06) | Team view / team list (F-03.2), milestones (F-04), submission view (F-05), feedback (F-06) | Login: AC-01.8, AC-01.9 · team views: AC-03.7 · milestones: AC-04.2, AC-04.5, AC-04.6 · submission: AC-05.2, AC-05.6, AC-05.7 · feedback: AC-06.2, AC-06.5 |
| 2 | Team membership (F-07), milestone edit/close/late window (F-08), resubmission (F-09), grade (F-10) | Members (F-07), version history (F-09), grades (F-10) | AC-07.6, AC-08.8, AC-09.8, AC-10.5 |
| 3 | Overview filters (F-12), export (F-13) | Progress board (F-11), overview + filters (F-12), export (F-13) | AC-11.6, AC-12.5, AC-13.5 + SR-01 E2E audit of every form and list |
