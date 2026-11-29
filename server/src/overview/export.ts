import type { StudentGrade } from "../grades/projection.js";
import { HttpError } from "../errors.js";

export interface OverviewCsvRow {
  teamId: number; teamName: string; milestoneId: number; title: string; dueAt: Date;
  window: string; submissionState: string; feedbackState: string; latestVersion: number | null;
  grade: StudentGrade;
}

const COLUMNS = [
  "team_id", "team_name", "milestone_id", "milestone_title", "due_at_utc", "window",
  "submission_state", "feedback_state", "latest_version", "grade_released", "grade_score",
];
const MAX_ROWS = 10_000;
const BATCH_SIZE = 512;

function literalText(value: string): string {
  // Use the first significant character, and also protect leading tabs/line breaks.
  const leadingWhitespace = value.slice(0, value.length - value.trimStart().length);
  return /^[=+\-@]/.test(value.trimStart()) || /[\t\r\n]/.test(leadingWhitespace) ? "'" + value : value;
}

function field(value: string | number | boolean | null): string {
  const text = value === null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function serializeOverviewCsv(rows: readonly OverviewCsvRow[]): string {
  const records = rows.map((row) => [
    row.teamId, literalText(row.teamName), row.milestoneId, literalText(row.title), row.dueAt.toISOString(),
    row.window, row.submissionState, row.feedbackState, row.latestVersion,
    row.grade.released, row.grade.released ? row.grade.score : null,
  ].map(field).join(","));
  return `\ufeff${[COLUMNS.join(","), ...records].join("\r\n")}\r\n`;
}

export async function collectExportMatches<T extends { id: number }>(
  readBatch: (cursor: number | undefined, take: number) => Promise<T[]>,
  matches: (row: T) => boolean,
): Promise<T[]> {
  const rows: T[] = [];
  let cursor: number | undefined;
  for (;;) {
    // Query only enough ordered candidates to reach the first match beyond the limit.
    const take = Math.min(BATCH_SIZE, MAX_ROWS + 1 - rows.length);
    const page = await readBatch(cursor, take);
    for (const row of page) {
      if (!matches(row)) continue;
      if (rows.length === MAX_ROWS) {
        throw new HttpError(400, "VALIDATION_ERROR", "Check the highlighted fields", {
          filters: "Narrow your filters to no more than 10,000 milestones.",
        });
      }
      rows.push(row);
    }
    if (page.length < take) return rows;
    cursor = page[page.length - 1].id;
  }
}
