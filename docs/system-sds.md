# System-level software design specification

Version 0.8 · 2026-12-10 · Final: `v1.0.0` (`c8bc768`, revision `cpms-00011-v5m`) on `main`; F-01 to F-13 released, including F-11 phase 2, F-12 and F-13, with the CI secret scan (D-09) and the NFR-09 perf seed. (v0.7: 2026-11-26, D2 (#87): `v0.6.0` released; F-11 phase 2, F-12 and F-13 were approved designs.) (v0.6: 2026-11-26, `v0.5.0` released; F-11 phase 1 integrated on staging `107b82a`.) (v0.5: 2026-11-25, D2 Part D, staging `4f56155` and PR #94.) (v0.4: 2026-11-24, Lab 7 CR-01, #73; v0.3: 2026-11-04, D1 Part C, Issue #3, PR #30 re-review.)

This document describes the system design. The [SRS](srs.md) defines required behavior, the [decision log](decisions.md) records design decisions, the [traceability matrix](traceability.md) maps requirements to verification and the [change register](changes.md) lists findings since Sprint 1. Feature contracts specify concrete endpoints and tests.

**What is built (10 Dec 2026):**
- **Released on `main`** (`v1.0.0`, `c8bc768`, deployed revision `cpms-00011-v5m`): F-01 to F-13, CR-01 and CR-02. Sprint 1 was accepted as `v0.3.0`, Sprint 2 as `v0.5.0` (`2fde19e`), and F-11 phase 1 was released in `v0.6.0` (`6464f87`).
- **After the Final submission:** CR-03 UI polish (#135), merged to staging in #147 (16 Dec), ships in `v1.1.0`. It changes presentation only, not this design.

## Architecture and enforcement

- **Browser:** React, Vite and TypeScript handle routing, role-specific navigation, accessible status messages and field feedback. UI visibility is not an authorization boundary.
- **API:** Express and TypeScript authenticate requests, enforce role and ownership, validate input and apply business rules before writing. Prisma scopes reads by authenticated identity and supplies transactions for multi-row writes.
- **Database:** PostgreSQL 16 stores identities, assignments, sessions and project records. Foreign keys, uniqueness and indexes protect relationships and support scoped queries. Vitest/Supertest cover unit and API behavior against a real PostgreSQL schema; Playwright covers browser workflows.
- **Runtime:** during development Vite and Express run separately. In production one Express container serves the built client and the API, with SPA fallback outside the API namespace.

```mermaid
flowchart LR
  Browser["Browser: React / Vite"] -->|HTTPS| Express
  subgraph Run["Cloud Run service cpms"]
    Express["Express: SPA and API"] --> Guards["Auth → role → ownership"]
    Guards --> Rules["Validation and business rules"]
    Rules --> Prisma["Prisma (transactions, row locks)"]
  end
  Prisma --> DB["Cloud SQL PostgreSQL 16"]
  Job["Cloud Run job cpms-migrate"] --> DB
```

## Data model

| Entity | Relationships and integrity |
| --- | --- |
| User / Session | One role per User (Student or Supervisor), unique normalized email, password hash only. User 1:N Session; each session stores a unique token hash and expiry. |
| Course / Team | Course 1:N Team. Course code is unique; team name is unique within its course. One offering per deployment (AS-01): F-07 creates teams only when exactly one course exists. |
| TeamMember | Team 1:N membership rows, each pointing to a student. Student ID is the membership key, so a student has zero or one team. F-07 adds and removes rows; removal is refused for an author of any version (BR-16). |
| SupervisorTeam | Team N:M supervisors through assignments; the composite key prevents duplicates and supports co-supervision. F-07 assigns the creator. |
| Milestone | Team 1:N Milestone. Title, description and UTC due time (F-04). F-08 adds an optional late window and a manual close. There is no delete endpoint (BR-14). |
| Submission | Milestone 1:N versions. The version number is unique per milestone; the next version is allocated inside a transaction that holds the milestone lock, with a retry on a version collision (F-09). Earlier versions are never changed. Versions made in the late window are marked Late. |
| Feedback | Each feedback record points to exactly one Submission version and its supervisor author; newer versions don't move it (BR-10). |
| Grade (F-10) | One optional row per milestone (a team grade): the current draft and the released snapshot, kept apart. Students only ever see the released snapshot, through the shared `studentGrade(row)` projection (also used by F-11 phase 2 and F-13). |

For nested records, resolve the owning team and apply the same ownership check as team routes. Never trust client-supplied owner, author, role, timestamps or version numbers. Server time controls writes. The window and the team status are separate values (DEC-13): a manual close changes the window, not the team status. Late-window writes are marked Late, including a first submission (DEC-14).

### Major fields

Rows mirror [the Prisma schema](../server/prisma/schema.prisma) and its nine migrations, using database column names. All nine migrations, including the Grade table, are deployed with `v0.5.0`; `v0.6.0` and `v1.0.0` add none.

| Entity | Fields and key constraints |
| --- | --- |
| User | `id` PK, `email` unique, `name`, `role`, `password_hash`, `created_at` |
| Session | `id` PK, `token_hash` unique, `user_id` FK, `created_at`, `expires_at` |
| Course | `id` PK, `code` unique, `name` |
| Team | `id` PK, `course_id` FK, `name`; unique (`course_id`, `name`) |
| TeamMember | `student_id` PK and User FK, `team_id` FK |
| SupervisorTeam | `supervisor_id` User FK and `team_id` Team FK; composite PK |
| Milestone | `id` PK, `team_id` FK, `title` (1–120), `description` (≤ 2000), `due_at` (`timestamp(3)` holding UTC; at least 24 h after server time on create and extend, CR-01), `created_by` FK, `created_at`; F-08: `late_until` (nullable, after `due_at`), `closed_at` and `closed_by` (nullable, set together); index (`team_id`, `due_at`, `id`) |
| Submission | `id` PK, `milestone_id` FK (team scope from `Milestone.team_id`), `version`, `title` (1–120), `description` (≤ 2000), `link` (absolute HTTP/HTTPS), `submitted_by` Student FK, `submitted_at` (server time); F-09: `late` boolean (default false); unique (`milestone_id`, `version`) |
| Feedback | `id` PK, `submission_id` FK to a specific version, `supervisor_id` User FK, `text` (1–2000 after trimming), `created_at`; index (`submission_id`, `created_at`, `id`) |
| Grade | `milestone_id` PK and FK (team from the milestone), `draft_score`, `updated_by`, `updated_at`, nullable `released_score`, `released_by`, `released_at`. SQL CHECK constraints: scores 0–100; release fields all set or all null (migration `20261125150000_add_grades`) |

```mermaid
erDiagram
  USER ||--o{ SESSION : has
  COURSE ||--o{ TEAM : contains
  USER ||--o| TEAM_MEMBER : joins
  TEAM ||--o{ TEAM_MEMBER : includes
  USER ||--o{ SUPERVISOR_TEAM : supervises
  TEAM ||--o{ SUPERVISOR_TEAM : has
  TEAM ||--o{ MILESTONE : owns
  MILESTONE ||--o{ SUBMISSION : versions
  MILESTONE ||--o| GRADE : "graded by"
  USER ||--o{ SUBMISSION : submits
  SUBMISSION ||--o{ FEEDBACK : receives
  USER ||--o{ FEEDBACK : authors
```

Use reviewed Prisma migrations in order. Deployment runs `prisma migrate deploy` in the `cpms-migrate` job, never schema push or reset. Sprint 2 migrations are additive (nullable or defaulted columns), so `v0.4.0` stays a safe rollback target. The opt-in demo seed uses environment-supplied passwords, can be repeated without duplicating fixtures, and runs one invocation per schema at a time. See [F-03.1](sprints/sprint-1/F-03-seed.md). A separate opt-in **perf seed** (`SEED_PERF_DATA=true` with `PERF_DEMO_PASSWORD`) adds the NFR-09 workload: a Perf Supervisor, 20 Perf Students and teams, 200 milestones, 200 submissions and 60 feedback entries. It checks every reserved row first and writes in one transaction, aborting on any conflict ([NFR-09 contract](sprints/sprint-3/NFR-09-performance.md)).

### Concurrency

| Write | Rule | Feature |
| --- | --- | --- |
| Milestone edit or close | Locks the milestone row (`SELECT … FOR UPDATE`) inside a transaction, then re-reads it | F-08 |
| Submission | Locks the milestone, then the submitter's membership row; decides closed → deadline → version `max + 1` (Late in the late window). A collision on (`milestone_id`, `version`) is retried in a fresh transaction up to 3 times, then 409 `SUBMISSION_CONFLICT`; any other error is passed on | F-08, F-09, F-07 |
| Member removal | Locks the membership row only, checks for authored work, then deletes. **Lock order is milestone → membership** everywhere, so these writes can't deadlock | F-07 |
| Grade save and release | Lock the milestone row, re-check the Supervisor's assignment, then upsert the draft, or publish it only if it still equals the confirmed `expectedScore` (otherwise 409 `GRADE_DRAFT_CHANGED`). A repeat release of an unchanged score keeps the original record | F-10 |
| Paged lists | One RepeatableRead snapshot for a page and its count. The F-11 board also reads its team (scoped) and validates the page inside the snapshot. F-12 checks the team filter and reads the scoped, ordered milestones in one RepeatableRead snapshot; row states, filters, count, and pagination are computed in memory from that snapshot after the transaction | F-04, F-11, F-12 |
| CSV export | Reuses the F-12 scope, filters, order and row states, and scans bounded ordered batches in one RepeatableRead snapshot, computing row states and filtering each batch inside it. It fetches at most 10,001 matches and refuses more than 10,000 rows with 400 rather than truncating | F-13 |

Race tests force the overlap in two different ways:
- **F-08** (`milestones-concurrency.test.ts`): after warming several pool connections, a helper holds the milestone lock for a fixed **1,500 ms** while the competing edit or submission starts. The test then checks that the competitor's result reflects the holder's committed change. It's time-based and doesn't ask PostgreSQL who is blocked (changes.md D-01).
- **F-07 and F-10** (`team-management.test.ts`, `grades-concurrency.test.ts`): the holder keeps its transaction open until PostgreSQL's `pg_blocking_pids` shows the competitor **waiting on the holder**; F-10 also checks that the waiting statement is the milestone `FOR UPDATE`. Only then is the holder released (changes.md D-04).
- **F-09** (`resubmission.test.ts`, TEST-09.6i) sends two submissions at once and checks the versions; the deterministic collision and retry budget are unit-tested with a fake store (TEST-09.6u).

The F-07, F-08 and F-10 race tests were each checked to fail when the production lock is removed.

## API, identity and permissions

API routes live under `/api` and return JSON, except intentional no-content responses and the CSV export (F-13). Failures use `{ "error": { "code": "...", "message": "..." } }`, with field messages for validation. They never expose SQL, stack traces or raw internal errors. For protected requests the order is authentication (401) → role (403) → ownership (404) → body or query validation (400) → business rule (409). Cross-team access gets the same 404 as a missing record (DEC-10).

- Use camelCase JSON keys, positive integer IDs and ISO 8601 UTC timestamps. Convert deadlines to Asia/Bangkok for display.
- Use 200 for reads, 201 for creation and 204 for no-content operations.
- Lists return 50 rows per page, with `page`, `pageSize` and `total`.

| Method and path | Role | Feature | Status |
| --- | --- | --- | --- |
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Any | F-01 | Released |
| `GET /api/teams/mine` | Student | F-03.2 | Released |
| `GET /api/teams` | Supervisor | F-03.2 | Released |
| `POST /api/teams`, `GET /api/teams/:teamId`, `GET /api/teams/:teamId/member-candidates`, `POST /api/teams/:teamId/members`, `DELETE /api/teams/:teamId/members/:studentId` | Supervisor | F-07 | Released |
| `GET` / `POST /api/teams/:teamId/milestones` | Team (read), Supervisor (create) | F-04 | Released |
| `GET /api/milestones/:milestoneId` | Team | F-04 | Released |
| `PATCH /api/milestones/:milestoneId`, `POST /api/milestones/:milestoneId/close` | Supervisor | F-08 | Released |
| `POST /api/milestones/:milestoneId/submissions` | Student | F-05, F-09 | Released |
| `GET /api/milestones/:milestoneId/submission` (latest), `GET …/submissions` (history) | Team | F-05, F-09 | Released |
| `GET` / `POST /api/submissions/:submissionId/feedback` | Team (read), Supervisor (write) | F-06 | Released |
| `GET /api/teams/:teamId/progress` | Team | F-11 | Released (phase 1 `v0.6.0`; phase 2 with the released grade, `v1.0.0`) |
| `GET`, `PUT /api/milestones/:milestoneId/grade`, `POST …/grade/release` (`{expectedScore}` from F-10 v0.5) | Team (read), Supervisor (write) | F-10 | Released |
| `GET /api/overview?team=&state=&page=` | Supervisor | F-12 | Released (`v1.0.0`) |
| `GET /api/overview/export?team=&state=` (CSV) | Supervisor | F-13 | Released (`v1.0.0`) |

| Operation | Student | Supervisor |
| --- | --- | --- |
| Session identity/logout | Own session | Own session |
| Team view | Own roster; no team → 404 and the FR-05 empty state | Assigned teams; create teams and manage their members (F-07) |
| Milestones | Read own team's, with window and team status | Read, create, edit, extend, set a late window and close for assigned teams (F-04, F-08) |
| Submissions | Submit versions for own team while the window accepts work; read the history | Read assigned teams' versions; no submission writes |
| Feedback and grades | Read own team's feedback per version; the released grade only | Write feedback on any version; save a draft grade and release the confirmed one |
| Progress and reporting | Own progress board with the released grade (F-11); no Overview (redirected home; the API returns 403) | Overview with team and state filters, and the CSV export, for assigned teams only (F-12, F-13) |

`POST /api/auth/login` verifies bcrypt (work factor at least 10; default 12) and returns an opaque token and public user data. Passwords longer than 72 bytes are rejected, never truncated. Unknown email and wrong password return the same 401. The browser keeps the token in sessionStorage and sends it as Bearer; PostgreSQL stores only its SHA-256 hash. Sessions expire after a fixed eight hours, and logout revokes the presented session. Tokens and passwords are never logged. See [authentication](sprints/sprint-1/F-01-auth.md) and [authorization](sprints/sprint-1/F-02-authz.md).

## Screens and states

| Screen | Navigation and states |
| --- | --- |
| Login and protected shell | Anonymous access redirects to login. Field validation, safe sign-in errors, and loading while the session is checked. A 401 during use returns to login with an expiry notice. |
| My team / My teams | Student opens own roster; Supervisor opens assigned teams. Loading, role-specific empty text, safe error with Retry. |
| Team management (F-07) | Supervisors create a team, open a roster, search and page through eligible students and confirm removals. Recoverable errors keep inputs; authors stay in the roster. |
| Milestones (F-04) | List with window and team status, pagination, and the Supervisor create form with field errors. |
| Milestone page (F-05, F-06, F-08, F-09) | Latest version, Earlier versions with their own feedback, "Submit a new version" while the window accepts work (with a Late notice), Supervisor edit/extend/late window/close with confirmation. |
| Progress (F-11, Student) | Table per milestone: due (ICT), window, team status, latest version with a Late badge, feedback status. Stacked rows on narrow screens; no horizontal scrolling. Phase 2 adds the released grade or "Not released", never a draft. |
| Grades (F-10) | Grade section on the milestone page: Students see Not released or the score; Supervisors save a draft and release the confirmed one. |
| Overview (F-12, Supervisor) | One row per milestone across the supervised teams: team, milestone, due, window, submission state (Late / Submitted / Missing / Not due) and feedback state. Team select and state checkboxes, kept in the URL (`/overview?team=&state=&page=`); a filter change returns to page 1. Loading, empty, error with Retry, pagination; an older response never replaces the current filters' rows. |
| CSV export (F-13, Supervisor) | "Download CSV" on the Overview exports the current filters. UTF-8 with BOM, CRLF, quoted cells, a `'` prefix on formula-like team names and titles, published grades only. The button is disabled while the file loads; a filter change aborts a pending download and clears its alert (D-17). Errors keep the filters. |

## Configuration and delivery

`DATABASE_URL` is required server-side; `PORT`, `HOST`, `CLIENT_ORIGINS`, `NODE_ENV`, `CLIENT_DIST_DIR` and `BCRYPT_COST` control runtime configuration. `SEED_DEMO_DATA`, `STUDENT_DEMO_PASSWORD` and `SUPERVISOR_DEMO_PASSWORD` are for opt-in demo seeding; `SEED_PERF_DATA` and `PERF_DEMO_PASSWORD` for the opt-in perf seed; `PERF_BASE_URL`, `PERF_EMAIL` and `PERF_COLD` for the NFR-09 timing script (`npm run perf:nfr09`); `TEST_DATABASE_URL` and `E2E_DATABASE_URL` are for disposable test databases. See the [environment example](../server/.env.example). Never commit `.env` or put secrets in Vite variables.

**Delivery (in place since Lab 5):**
1. **Pull request:** `test-and-docker` runs on every PR into `main` or `staging/**` and is required by the `protect-main` ruleset (1 approval, up-to-date branch). Its first step is the gitleaks secret scan of the full Git history (D-09, NFR-12); then the server and client suites and the Docker build.
2. **Merge to `main`:** `deploy.yml` builds one Docker image, pushes it to Artifact Registry, runs the `cpms-migrate` job (`prisma migrate deploy`), deploys a new revision of the Cloud Run service `cpms` and smoke-tests `/api/health` (which reports the commit) and `/api/ready`.
3. **Credentials:** GitHub Actions authenticates with Workload Identity Federation (no service-account keys). Secret Manager supplies database credentials and demo passwords only to the job that needs them.
4. **Rollback:** the previous revision is kept. Traffic can return to it when the database is compatible; Sprint 2 migrations are additive and `v1.0.0` adds none, so `cpms-00010-6vv` (`v0.6.0`) is a safe rollback target.

**Branches:** feature branches merge into `staging/sprint-N`, and each release is a reviewed PR from staging to `main` with a tag (DEC-11). For D2, F-11 phase 1 also goes through `staging/sprint-2` (DEC-15). Playwright runs locally against an isolated `cpms_e2e` schema; it isn't part of CI.
