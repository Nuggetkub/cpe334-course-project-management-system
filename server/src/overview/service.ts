import type { Prisma } from "@prisma/client";
import type { AuthUser } from "../auth/middleware.js";
import { parseId, teamScope } from "../auth/authorize.js";
import { notFoundError } from "../errors.js";
import { studentGrade } from "../grades/projection.js";
import { PAGE_SIZE } from "../milestones/routes.js";
import { submissionWindow } from "../milestones/status.js";
import { prisma } from "../prisma.js";
import { collectExportMatches } from "./export.js";
import type { OverviewFilters, OverviewQuery } from "./filters.js";
import { feedbackState, submissionState } from "./states.js";

// Per milestone: its team, and only the latest version with that version's feedback count (BR-10).
const select = {
  id: true, title: true, dueAt: true, lateUntil: true, closedAt: true,
  team: { select: { id: true, name: true } },
  submissions: {
    orderBy: { version: "desc" }, take: 1,
    select: { version: true, late: true, _count: { select: { feedback: true } } },
  },
} as const;

const orderBy: Prisma.MilestoneOrderByWithRelationInput[] = [
  { team: { name: "asc" } }, { dueAt: "asc" }, { id: "asc" },
];
type Milestone = Prisma.MilestoneGetPayload<{ select: typeof select }>;

async function scopedMilestones(tx: Prisma.TransactionClient, user: AuthUser, team: unknown) {
  const scope = teamScope(user);
  let teamId: number | null = null;
  if (team !== undefined) {
    const id = parseId(team);
    const visible = id === null ? null : await tx.team.findFirst({ where: { id, ...scope }, select: { id: true } });
    if (!visible) throw notFoundError();
    teamId = visible.id;
  }
  return { teamId, where: { team: scope, ...(teamId === null ? {} : { teamId }) } };
}

function overviewRow(m: Milestone, now: Date) {
  const latest = m.submissions[0] ?? null;
  return {
    teamId: m.team.id, teamName: m.team.name, milestoneId: m.id, title: m.title, dueAt: m.dueAt,
    window: submissionWindow(m, now),
    submissionState: submissionState(m.dueAt, latest, now),
    feedbackState: feedbackState(latest && { feedbackCount: latest._count.feedback }),
    latestVersion: latest?.version ?? null,
  };
}

function matchesStates(states: OverviewFilters["states"]) {
  const wanted = new Set<string>(states);
  return (row: ReturnType<typeof overviewRow>) => wanted.size === 0 ||
    wanted.has(row.submissionState) || (wanted.has("AWAITING") && row.feedbackState === "AWAITING");
}

/**
 * F-12 overview, read in one RepeatableRead snapshot. The `team` filter must be one of the caller's
 * supervised teams (unknown, malformed, repeated or another team's ID → fixed 404, DEC-10); then one query
 * scoped to those teams (BR-02). The states come from the shared functions, and filtering and paging are
 * applied to those states, so a row's state is computed in one place only.
 */
export async function readOverview(user: AuthUser, query: OverviewQuery, now: Date) {
  const { teamId, milestones } = await prisma().$transaction(async (tx) => {
    const { teamId, where } = await scopedMilestones(tx, user, query.team);
    const milestones = await tx.milestone.findMany({ where, select, orderBy });
    return { teamId, milestones };
  }, { isolationLevel: "RepeatableRead" });

  const matching = milestones.map((m) => overviewRow(m, now)).filter(matchesStates(query.states));
  const start = (query.page - 1) * PAGE_SIZE;
  return {
    rows: matching.slice(start, start + PAGE_SIZE), page: query.page, pageSize: PAGE_SIZE, total: matching.length,
    filters: { team: teamId, state: query.states },
  };
}

/** F-13: same team scope, order and state functions as F-12, without changing its JSON query. */
export async function readOverviewExport(user: AuthUser, filters: OverviewFilters, now: Date) {
  const matches = matchesStates(filters.states);
  return prisma().$transaction(async (tx) => {
    const { where } = await scopedMilestones(tx, user, filters.team);
    const matching = await collectExportMatches(async (cursor, take) => {
      const batch = await tx.milestone.findMany({
        where, orderBy, take,
        ...(cursor === undefined ? {} : { cursor: { id: cursor }, skip: 1 }),
        select: { ...select, grade: { select: { releasedScore: true } } },
      });
      return batch.map((m) => ({
        id: m.id, row: overviewRow(m, now), grade: studentGrade(m.grade),
      }));
    }, (m) => matches(m.row));
    return matching.map(({ row, grade }) => ({ ...row, grade }));
  }, { isolationLevel: "RepeatableRead", timeout: 15_000 });
}
