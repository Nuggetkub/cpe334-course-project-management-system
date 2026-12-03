import { Router } from "express";
import { requireRole } from "../auth/authorize.js";
import { requireAuth } from "../auth/middleware.js";
import { asyncHandler } from "../errors.js";
import { serializeOverviewCsv } from "./export.js";
import { parseOverviewFilters, parseOverviewQuery } from "./filters.js";
import { readOverview, readOverviewExport } from "./service.js";

// F-12: mounted at /api/overview. 401 → 403 (Supervisors only) → 400 state/page → fixed 404 team. Read only.
export const overviewRouter = Router();

overviewRouter.get("/", requireAuth, requireRole("SUPERVISOR"), asyncHandler(async (req, res) => {
  const query = parseOverviewQuery(req.query as Record<string, unknown>);
  res.json(await readOverview(req.user!, query, req.app.locals.now()));
}));

overviewRouter.get("/export", requireAuth, requireRole("SUPERVISOR"), asyncHandler(async (req, res) => {
  const filters = parseOverviewFilters(req.query as Record<string, unknown>);
  const rows = await readOverviewExport(req.user!, filters, req.app.locals.now());
  // Set attachment headers only after validation, authorization and the cap check succeed.
  res.set({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="cpms-progress.csv"',
    "Cache-Control": "no-store",
  }).send(serializeOverviewCsv(rows));
}));
