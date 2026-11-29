import type { StudentGrade } from "../grades/projection.js";

export interface OverviewCsvRow {
  teamId: number; teamName: string; milestoneId: number; title: string; dueAt: Date;
  window: string; submissionState: string; feedbackState: string; latestVersion: number | null;
  grade: StudentGrade;
}

// RED scaffolding: typed public surfaces for the tests, no behavior yet.
export function serializeOverviewCsv(_rows: readonly OverviewCsvRow[]): string {
  throw new Error("CSV serialization not implemented");
}

export async function collectExportMatches<T extends { id: number }>(
  _readBatch: (cursor: number | undefined, take: number) => Promise<T[]>,
  _matches: (row: T) => boolean,
): Promise<T[]> {
  throw new Error("CSV result collection not implemented");
}
