import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { disconnectPrisma, prisma } from "../src/prisma.js";
import { cleanDatabase, createTeamsFixture, signIn } from "./support/teams.js";
import { createUser } from "./support/users.js";

const NOW = new Date("2026-11-28T12:00:00.000Z");
const due = (days: number) => new Date(NOW.getTime() + days * 86400_000);
const app = createApp({ clientDistDir: null, now: () => NOW });
const header = "team_id,team_name,milestone_id,milestone_title,due_at_utc,window,submission_state,feedback_state,latest_version,grade_released,grade_score";
let f: Awaited<ReturnType<typeof createTeamsFixture>>;
const tokens = new Map<number, string>();

async function get(path: string, actor?: number) {
  const req = request(app).get(path);
  if (actor === undefined) return req;
  if (!tokens.has(actor)) tokens.set(actor, await signIn(actor));
  return req.set("Authorization", `Bearer ${tokens.get(actor)}`);
}
const csv = (actor?: number, query = "") => get(`/api/overview/export${query}`, actor);
const milestone = (teamId: number, title: string, dueAt = due(-1)) =>
  prisma().milestone.create({ data: { teamId, title, dueAt, createdBy: f.users.pA.id } });

// Independent reader for RFC-style quoted fields, including quoted embedded CR/LF.
function records(text: string): string[][] {
  expect(text.charCodeAt(0)).toBe(0xfeff);
  expect(text.endsWith("\r\n")).toBe(true);
  const rows: string[][] = [];
  let row: string[] = [];
  const token = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n)/gy;
  token.lastIndex = 1;
  for (let i = 1; i < text.length;) {
    const match = token.exec(text);
    if (!match) throw new Error(`Invalid CSV cell at offset ${i}`);
    row.push(match[1]?.replaceAll('""', '"') ?? match[2]);
    if (match[3] === "\r\n") { rows.push(row); row = []; }
    i = token.lastIndex;
  }
  expect(rows.shift()).toEqual(header.split(","));
  expect(rows.every((r) => r.length === header.split(",").length)).toBe(true);
  return rows;
}

beforeEach(async () => {
  await cleanDatabase();
  tokens.clear();
  f = await createTeamsFixture();
});
afterAll(async () => {
  await cleanDatabase();
  await disconnectPrisma();
});

describe("F-13 supervisor CSV export", () => {
  it("TEST-13.1i matches all F-12 pages and preserves team, state, due date and ID order", async () => {
    const a2 = await prisma().team.create({ data: { courseId: f.course.id, name: "Team A2" } });
    await prisma().supervisorTeam.create({ data: { supervisorId: f.users.pA.id, teamId: a2.id } });
    await prisma().milestone.createMany({ data: Array.from({ length: 51 }, (_, i) => ({
      teamId: f.teamA.id, title: `A missing ${i}`, dueAt: due(-1), createdBy: f.users.pA.id,
    })) });
    const awaiting = await milestone(f.teamA.id, "A needs feedback", due(1));
    await prisma().submission.create({ data: {
      milestoneId: awaiting.id, version: 1, title: "Team A work", link: "https://example.com/f13-evidence",
      submittedBy: f.users.sA.id, submittedAt: NOW,
    } });
    await milestone(f.teamA.id, "A future", due(2));
    await milestone(a2.id, "A2 missing", due(-2));
    await milestone(f.teamB.id, "B private milestone", due(-2));

    const cases = [["", 54], ["state=MISSING&state=AWAITING", 53], [`team=${f.teamA.id}`, 53],
      [`team=${f.teamA.id}&state=MISSING&state=AWAITING`, 52]] as const;
    for (const [filters, count] of cases) {
      const expected = [];
      for (const page of [1, 2]) {
        const response = await get(`/api/overview?${filters ? filters + "&" : ""}page=${page}`, f.users.pA.id);
        expect(response.status).toBe(200);
        expect(response.body.total).toBe(count);
        expected.push(...response.body.rows.map((r: { milestoneId: number; window: string; submissionState: string; feedbackState: string; latestVersion: number | null }) =>
          [String(r.milestoneId), r.window, r.submissionState, r.feedbackState, String(r.latestVersion ?? "")]));
      }
      const res = await csv(f.users.pA.id, `?${filters ? filters + "&" : ""}page=ignored`);
      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toBe("text/csv; charset=utf-8");
      expect(res.headers["content-disposition"]).toBe('attachment; filename="cpms-progress.csv"');
      expect(res.headers["cache-control"]).toBe("no-store");
      const rows = records(res.text);
      expect(rows).toHaveLength(count);
      expect(rows.map((r) => [r[2], ...r.slice(5, 9)])).toEqual(expected);
      expect(res.text).not.toMatch(/B private milestone|example.com/);
    }
  });

  it("TEST-13.2i exports only the released snapshot, preserving a published zero", async () => {
    const points = [["Absent", null, null], ["Draft", 83, null], ["Zero", 0, 0], ["Edited", 99, 67]] as const;
    for (const [title, draftScore, releasedScore] of points) {
      const m = await milestone(f.teamA.id, title);
      if (draftScore !== null) await prisma().grade.create({ data: {
        milestoneId: m.id, draftScore, updatedBy: f.users.pA.id, updatedAt: NOW, releasedScore,
        ...(releasedScore === null ? {} : { releasedBy: f.users.pA.id, releasedAt: NOW }),
      } });
    }
    const res = await csv(f.users.pA.id);
    expect(res.status).toBe(200);
    expect(records(res.text).map((r) => [r[3], r[9], r[10]])).toEqual([
      ["Absent", "false", ""], ["Draft", "false", ""], ["Zero", "true", "0"], ["Edited", "true", "67"],
    ]);
  });

  it("TEST-13.3i matches F-12 JSON denials and returns a header-only CSV when legitimately empty", async () => {
    const cases = [[undefined, "?state=invalid", 401], [f.users.sA.id, "?state=invalid", 403],
      [f.users.pA.id, `?team=${f.teamB.id}`, 404], [f.users.pA.id, "?team=999999", 404],
      [f.users.pA.id, "?team=bad", 404], [f.users.pA.id, `?team=${f.teamA.id}&team=${f.teamB.id}`, 404],
      [f.users.pA.id, "?state=invalid", 400]] as const;
    for (const [user, query, status] of cases) {
      const res = await csv(user, query);
      const overview = await get(`/api/overview${query}`, user);
      expect(res.status).toBe(status);
      expect(res.body).toEqual(overview.body);
      expect(res.headers["content-type"]).toMatch(/^application\/json/);
      expect(res.headers["content-disposition"]).toBeUndefined();
    }
    await milestone(f.teamA.id, "No matching state");
    const empty = await csv(f.users.pA.id, "?state=NOT_DUE");
    const noTeams = await csv((await createUser("SUPERVISOR")).id);
    for (const result of [empty, noTeams]) {
      expect(result.status).toBe(200);
      expect(result.text).toBe(`\ufeff${header}\r\n`);
    }
  });

  it("TEST-13.3i exactly 10000 filtered rows succeeds, one more returns JSON only", async () => {
    // An earlier nonmatching row must not consume the cap, even across database batches.
    await milestone(f.teamA.id, "Excluded", due(-2));
    for (let start = 0; start < 10_000; start += 1000) {
      await prisma().milestone.createMany({ data: Array.from({ length: 1000 }, (_, i) => ({
        teamId: f.teamA.id, title: `Future ${start + i}`, dueAt: due(1), createdBy: f.users.pA.id,
      })) });
    }
    const res = await csv(f.users.pA.id, "?state=NOT_DUE");
    expect(res.status).toBe(200);
    expect(records(res.text)).toHaveLength(10_000);
    await milestone(f.teamA.id, "Too many", due(1));
    const over = await csv(f.users.pA.id, "?state=NOT_DUE");
    expect(over.status).toBe(400);
    expect(over.body.error).toMatchObject({ code: "VALIDATION_ERROR", fields: { filters: expect.any(String) } });
    expect(over.headers["content-disposition"]).toBeUndefined();
    expect(over.headers["content-type"]).toMatch(/^application\/json/);
    expect(over.text).not.toContain(header);
  }, 30_000);

  it("AC-13.4 HTTP format: Thai, quoting, multiline records and formula-like text", async () => {
    const team = await prisma().team.update({ where: { id: f.teamA.id }, data: { name: '  =ทีม, "หนึ่ง"' } });
    const titles = ['ภาษาไทย, "บทที่ 1"\r\nบรรทัดถัดไป', " \tplain", "\nline", "  @name", "-test", "+test", "a=b", "0"];
    for (const title of titles) await milestone(team.id, title);
    const res = await csv(f.users.pA.id);
    expect(res.status).toBe(200);
    const rows = records(res.text);
    expect(rows.map((r) => r[3])).toEqual(titles.map((title, i) => i >= 1 && i <= 5 ? "'" + title : title));
    expect(rows.every((r) => r[0] === String(team.id) && r[1] === "'" + team.name && r[4] === due(-1).toISOString())).toBe(true);
    expect(res.text).toContain('"ภาษาไทย, ""บทที่ 1""\r\nบรรทัดถัดไป"');
  });
});
