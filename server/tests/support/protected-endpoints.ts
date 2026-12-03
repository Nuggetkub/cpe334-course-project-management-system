// NFR-02: every real protected endpoint, so TEST-02.1 checks each one for 401.
// Each feature PR that adds a protected endpoint adds it here (F-02 contract §4).
// `:id` placeholders are filled with 1; the 401 must come before any lookup.

export interface ProtectedEndpoint {
  method: "get" | "post" | "put" | "patch" | "delete";
  path: string;
  feature: string;
}

export const PROTECTED_ENDPOINTS: ProtectedEndpoint[] = [
  { method: "get", path: "/api/auth/me", feature: "F-01" },
  { method: "post", path: "/api/auth/logout", feature: "F-01" },
  { method: "get", path: "/api/teams/mine", feature: "F-03.2" },
  { method: "get", path: "/api/teams", feature: "F-03.2" },
  { method: "post", path: "/api/teams", feature: "F-07" },
  { method: "get", path: "/api/teams/:teamId", feature: "F-07" },
  { method: "get", path: "/api/teams/:teamId/member-candidates", feature: "F-07" },
  { method: "post", path: "/api/teams/:teamId/members", feature: "F-07" },
  { method: "delete", path: "/api/teams/:teamId/members/:studentId", feature: "F-07" },
  { method: "get", path: "/api/teams/:teamId/milestones", feature: "F-04" },
  { method: "post", path: "/api/teams/:teamId/milestones", feature: "F-04" },
  { method: "get", path: "/api/teams/:teamId/progress", feature: "F-11" },
  { method: "get", path: "/api/overview", feature: "F-12" },
  { method: "get", path: "/api/overview/export", feature: "F-13" },
  { method: "get", path: "/api/milestones/:milestoneId", feature: "F-04" },
  { method: "patch", path: "/api/milestones/:milestoneId", feature: "F-08" },
  { method: "post", path: "/api/milestones/:milestoneId/close", feature: "F-08" },
  { method: "get", path: "/api/milestones/:milestoneId/grade", feature: "F-10" },
  { method: "put", path: "/api/milestones/:milestoneId/grade", feature: "F-10" },
  { method: "post", path: "/api/milestones/:milestoneId/grade/release", feature: "F-10" },
  { method: "post", path: "/api/milestones/:milestoneId/submissions", feature: "F-05" },
  { method: "get", path: "/api/milestones/:milestoneId/submission", feature: "F-05" },
  { method: "get", path: "/api/milestones/:milestoneId/submissions", feature: "F-09" },
  { method: "post", path: "/api/submissions/:submissionId/feedback", feature: "F-06" },
  { method: "get", path: "/api/submissions/:submissionId/feedback", feature: "F-06" },
];

export function concretePath(path: string): string {
  return path.replace(/:[A-Za-z]+/g, "1");
}
