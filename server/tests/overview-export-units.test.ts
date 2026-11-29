import { describe, expect, it } from "vitest";
import { collectExportMatches, serializeOverviewCsv, type OverviewCsvRow } from "../src/overview/export.js";

describe("F-13 CSV units", () => {
  it("TEST-13.3u proves the inclusive cap on matches, not on scanned candidates", async () => {
    const rows = Array.from({ length: 10_002 }, (_, i) => ({ id: i + 1 }));
    const batch = (cursor: number | undefined, take: number) => Promise.resolve(rows.slice(cursor ?? 0, (cursor ?? 0) + take));
    const under = await collectExportMatches(batch, (row) => row.id > 2);
    expect(under.map(({ id }) => id)).toEqual(rows.slice(2).map(({ id }) => id));
    await expect(collectExportMatches(batch, (row) => row.id > 1)).rejects.toMatchObject({
      status: 400, code: "VALIDATION_ERROR", fields: { filters: expect.any(String) },
    });
  });

  it("TEST-13.4u escapes only name/title and preserves quoted Thai, a published zero, UTC and CRLF", () => {
    const row: OverviewCsvRow = {
      teamId: 1, teamName: '  @ไทย, "หนึ่ง"', milestoneId: 2, title: "\tบรรทัด\nใหม่",
      dueAt: new Date("2026-11-29T03:00:00.000Z"), window: "OPEN", submissionState: "NOT_DUE",
      feedbackState: "NONE", latestVersion: null, grade: { released: true, score: 0 },
    };
    expect(serializeOverviewCsv([row])).toBe(
      "\ufeffteam_id,team_name,milestone_id,milestone_title,due_at_utc,window,submission_state,feedback_state,latest_version,grade_released,grade_score\r\n" +
      `1,"'  @ไทย, ""หนึ่ง""",2,"'\tบรรทัด\nใหม่",2026-11-29T03:00:00.000Z,OPEN,NOT_DUE,NONE,,true,0\r\n`,
    );
  });
});
