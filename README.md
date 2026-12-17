# Course Project Management System

CPE 334 Group Project — Semester 1/2026 — **Theme 6: Course Project Management System**

A course/supervision program where student teams submit milestone work and supervisors give feedback.
The product manages teams, milestones, submissions, feedback, and progress.

## Team

| Student ID | GitHub |
|---|---|
| 67070501046 | [@Nuggetkub](https://github.com/Nuggetkub) |
| 67070501069 | [@Earth2509](https://github.com/Earth2509) |

## Stack (same as Labs 1–4 / TokTickIT)

| Layer | Technology |
|---|---|
| UI | React 18 + Vite + TypeScript (`client/`) |
| API | Node.js + Express + TypeScript (`server/`) |
| Database | PostgreSQL via Prisma (migrations + seed) |
| Tests | Vitest + Supertest (unit/API), Playwright (`e2e/`) |
| Delivery | Docker + GitHub Actions + GCP (from Lab 5) |

## Repository layout

```
client/            React UI
server/            Express API + Prisma schema/migrations/seed
e2e/               Playwright end-to-end tests
docs/
  srs.md           Software Requirements Specification (FR/BR/NFR)
  features.md      Feature inventory
  traceability.md  Requirement → feature → sprint → AC → test
  system-sds.md    System-level design
  sprints/plan.md  Three-sprint plan
  sprints/sprint-N/  Feature contracts (SDS, AC, STS, DoD)
  labs/            Lab 5–7 evidence
  contributions.md Contribution table
  ai-use.md        AI-use declaration
```

## Git workflow

1. Create an **Issue** linked to the requirement/feature (`F-xx`) and its contract.
2. Branch from the current sprint staging branch: `feature/F-04-create-milestone`, `fix/D-03-...`, `docs/srs-baseline`.
3. Commit the **contract first**, then a **failing test**, then the implementation (TDD evidence).
4. Open a PR into `staging/sprint-N`. The **teammate** reviews with a specific check, question, or finding. Authors never approve their own PRs.
5. After integration/system tests pass, open a reviewed **release PR** `staging/sprint-N → main` and tag it (`v0.1.0`, `v0.2.0`, …).

| Branch | Purpose | Protection |
|---|---|---|
| `main` | Accepted releases only | PR + 1 approval |
| `staging/sprint-1` (then `-2`, `-3`) | Sprint integration | PR + 1 approval |

## Setup

Prerequisites: **Node.js 24**, and **PostgreSQL 16** — either Docker Desktop (recommended, needed for Lab 5 anyway) or your own install.

For a fresh clone, use `npm ci` separately in `server/`, `client/`, and the repository root (for Playwright). Each directory has a committed `package-lock.json`. The clean install uses the locked dependency tree and fails on a manifest/lockfile mismatch instead of rewriting the lockfile. Resolve intentional dependency changes in a separate reviewed change; do not repair or regenerate lockfiles during the timed NFR-08 walkthrough.

```bash
# 1. Database (Docker: throw-away local Postgres on port 5433)
docker compose up -d db

# 2. API
cd server
cp .env.example .env          # defaults match docker-compose.yml; edit DATABASE_URL for your own Postgres
npm ci                        # its postinstall step runs `prisma generate`
npx prisma generate           # safe to repeat; needed if postinstall did not generate the client
npx prisma migrate deploy     # apply committed migrations
npm run prisma:seed           # idempotent; safe to re-run
npm run dev                   # http://localhost:3000/api/health

# 3. UI (second terminal)
cd client
cp .env.example .env
npm ci
npm run dev                   # http://localhost:5173
```

### Tests

| Command (folder) | What it runs |
|---|---|
| `npm test` (`server/`) | Vitest + Supertest against an isolated `cpms_test` schema (reset and migrated each run; never touches `public`) |
| `npm run typecheck` (`server/`) | `tsc` over source and tests |
| `npm test` (`client/`) | Vitest + Testing Library (jsdom) |
| `npm ci && npm run e2e:install && npm run e2e` (root) | Playwright: resets a separate `cpms_e2e` schema with synthetic journey accounts, starts the API on 3101 and the UI on 4173, then drives Chromium |

### API endpoints

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Liveness — `200 {"status":"ok"}`, never touches the DB |
| `GET /api/ready` | Readiness — `200 {"status":"ready","db":"connected"}`, or `503` when the DB is unreachable |
| `POST /api/auth/login` | `{email, password}` → `200 {token, user}`; `401` for a wrong password or unknown email (same message) |
| `GET /api/auth/me` | `Authorization: Bearer <token>` → `200 {user}`; `401` when missing, expired (8 h) or logged out |
| `POST /api/auth/logout` | `Authorization: Bearer <token>` → `204`; the token stops working immediately |
| `GET /api/teams/mine` | Student's own roster; `404` if unassigned |
| `GET /api/teams` | Supervisor's assigned teams, or an empty list |
| `POST /api/teams` | Supervisor only; `{name}` → `201 {team}` with the creator automatically assigned to the new team |
| `GET /api/teams/:teamId` | Assigned Supervisor only → `{team}` with the team's roster |
| `GET /api/teams/:teamId/member-candidates?q=&page=1` | Assigned Supervisor only; up to 25 eligible students → `{students,page,hasMore}` |
| `POST /api/teams/:teamId/members` | Assigned Supervisor only; `{studentId}` → `201 {member}`; unavailable candidate → `409 STUDENT_UNAVAILABLE` |
| `DELETE /api/teams/:teamId/members/:studentId` | Assigned Supervisor only; `204` on removal, or `409 MEMBER_HAS_SUBMISSIONS` if the student authored any version for the team |
| `POST /api/teams/:teamId/milestones` | Assigned Supervisor only; `{title,description?,dueAt}` with explicit-zone future date → 201 `{milestone}` |
| `GET /api/teams/:teamId/milestones?page=1` | Team members / assigned Supervisors only; 50 rows per page ordered by dueAt, id → `{milestones,page,pageSize,total}` |
| `GET /api/milestones/:milestoneId` | Authorized read-only milestone detail, with separate window/team status |
| `POST /api/milestones/:milestoneId/submissions` | Students of the milestone's team only; `{title,description?,link}` (absolute http/https link) → `201 {submission}` with the next version; a closed window rejects the write, and membership is rechecked inside the transaction |
| `GET /api/milestones/:milestoneId/submission` | Team members and assigned Supervisors → `{milestone, submission}`; `submission` is `null` until the team submits |
| `GET /api/milestones/:milestoneId/grade` | Team Students see only the released score (including 0) or `{grade:{released:false}}`; assigned Supervisors also see the draft and, after release, `releasedAt` |
| `PUT /api/milestones/:milestoneId/grade` | Assigned Supervisor only; `{score}` (integer 0–100) → `200 {grade}`; saves the draft without changing the published score |
| `POST /api/milestones/:milestoneId/grade/release` | Assigned Supervisor only; JSON `{expectedScore}` (integer 0–100, the score the Supervisor confirmed) → `200 {grade}` with the released snapshot; `400` if `expectedScore` is missing or invalid; `409 GRADE_NOT_RECORDED` if no draft exists; `409 GRADE_DRAFT_CHANGED` if the saved draft no longer matches `expectedScore` (nothing is published) |
| `POST /api/submissions/:submissionId/feedback` | Assigned Supervisors only; `{text}` (1–2000 characters) → 201 `{feedback}` with author, time and the submission version |
| `GET /api/submissions/:submissionId/feedback` | Team members and assigned Supervisors → `{feedback: [...]}`, oldest first |

Errors always have the shape `{"error":{"code","message","fields?"}}`.

See the [Lab 5 deployment notes](docs/labs/lab05/deployment.md) for cloud
readiness, configuration sources, and the planned deployment smoke checks.

**Signing in locally (F-03.1):** set `SEED_DEMO_DATA=true` in `server/.env` and provide
`STUDENT_DEMO_PASSWORD` and `SUPERVISOR_DEMO_PASSWORD` (nonblank, at most 72 UTF-8 bytes each).
From the repository root, run `npm --prefix server run prisma:deploy-seed`.
Use `student1@example.test` or `supervisor1@example.test` with the corresponding password.
`smoke.student@example.test` is an unassigned Student for smoke login; it must stay on no team, or the seed (and so the deploy) fails.
`uat.student@example.test` starts on no team for team-management checks (UAT-07); the seed leaves its team alone.
Seeding is off by default, and rerunning it does not rotate existing passwords.
Run only one seed process at a time against a given schema. If concurrent runs race, retry after the other run finishes.
Use only synthetic data and inject deployed passwords as secrets; never commit them.
API and E2E tests create their own fixtures in isolated schemas.

**Checking protected team views (F-03.2):** After starting the API and client, sign in as
`student1@example.test` and open **My team** to check the team name, members, and assigned supervisors.
Sign out and use `supervisor1@example.test` to check that **My teams** lists only assigned teams.
The unassigned `smoke.student@example.test` account can be used to check the student empty state
using the same `STUDENT_DEMO_PASSWORD` as the other demo Students. See the [F-03.2 contract and test evidence](docs/sprints/sprint-1/F-03-team-views.md).

**Adding a protected endpoint (F-02):** never write permission logic in a route. Use the helpers in
`server/src/auth/authorize.ts` in this order: `requireAuth` (401) → `requireRole(...)` (403, wrong role)
→ `requireTeamAccess` or `assertTeamAccess` (404 for another team, no team or a missing record, the
same body as a nonexistent ID) → `jsonBody` (there is no global JSON parser) → body validation (400). Lists filter with `teamScope(req.user)` in the
query. In the same PR, add the endpoint to `server/tests/support/protected-endpoints.ts` (the 401 test
covers it from then on) and write its 403/404 tests with `expectForbidden` / `expectHidden` from
`server/tests/support/authz.ts`. The rules per endpoint are in `docs/sprints/sprint-1/F-02-authz.md` §1.5.

**Milestones (F-04 / Issue #9):** apply the additive migration before starting the new API. As a
demo Supervisor open **Milestones**, select an assigned team, and create a title, optional description,
and future due time. The form input is explicitly **Asia/Bangkok (UTC+07:00)** even on browsers in
another timezone; the API stores UTC and enforces future time using its own clock. Students open
**Milestones** or the link in **My team** to read their team's list and detail, without a create form.
Unassigned Students see the no-team state. Direct hidden-team URLs return the same 404 as missing data.
No demo milestones are seeded, preserving the empty/create journey. See the
[F-04 contract and verification](docs/sprints/sprint-1/F-04-milestone.md). F-05 adds submission controls
to the detail route and supplies actual submission presence to the shared status calculation.

### Production mode (what the Lab 5 container runs)

```bash
cd client && npm run build
cd ../server && npm run build && NODE_ENV=production npm start
# one process on $PORT serves the API under /api and the built UI (SPA fallback) everywhere else
```

### Whole stack in Docker (Lab 5, Issue #17)

Needs only Docker; no local Node.js or PostgreSQL.

```bash
docker compose up --build -d        # db → migrate (exits 0) → server :3000 → client :5173
docker compose ps -a                # db, server, client running; migrate "exited (0)"
curl --fail http://localhost:3000/api/ready   # PowerShell: curl.exe
# open http://localhost:5173
docker compose down                 # stop; data stays in the postgres_data volume
docker compose down -v              # stop and delete the data
```

- **Demo accounts:** the seed is off by default, so the app starts with an empty database. To sign in, put `SEED_DEMO_DATA=true`, `STUDENT_DEMO_PASSWORD` and `SUPERVISOR_DEMO_PASSWORD` in a `.env` next to `docker-compose.yml`. That file is git-ignored; never commit it. Then run `docker compose up -d` again.
- **Ports:** they are bound to `127.0.0.1`. Stop `npm run dev` first, since it also uses 3000 and 5173.
- **Images:**
  - The root `Dockerfile` builds the single image that CI and Cloud Run use: API and built UI on `$PORT`.
  - `server/Dockerfile` and `client/Dockerfile` (nginx, which proxies `/api` to the server) are used only by Compose.

### Database changes

Change `server/prisma/schema.prisma`, then `npx prisma migrate dev --name <what-changed>` and commit the new folder under `prisma/migrations/`.
Migrations must be **additive** (add tables/columns; no drop/rename in the same release) so the previous image still works after a Cloud Run rollback.
