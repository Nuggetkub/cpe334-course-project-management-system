import { expect, test, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { TOKEN_KEY } from "../client/src/auth/token";

const dist = resolve("client/dist");

test.beforeEach(async ({ page }) => {
  if (!existsSync(resolve(dist, "index.html"))) throw new Error("Build the client first (npm --prefix client run build).");
  // Deliver real production build assets from disk; block every other origin.
  // Only single-file Vite asset paths are permitted (no traversal).
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://cpms-ui.test") return route.abort();
    if (route.request().resourceType() === "document") return route.fulfill({ path: resolve(dist, "index.html"), contentType: "text/html" });
    const asset = /^\/assets\/([a-zA-Z0-9._-]+\.(?:js|css))$/.exec(url.pathname);
    if (asset) return route.fulfill({ path: resolve(dist, "assets", asset[1]), contentType: asset[1].endsWith(".js") ? "application/javascript" : "text/css" });
    return route.abort();
  });
});

const dueAt = "2027-01-15T05:00:00.000Z";
const submittedAt = "2027-01-12T05:00:00.000Z";
const student = { id: 1, name: "Demo Student", email: "student@example.test", role: "STUDENT" };
const supervisor = { id: 2, name: "Demo Supervisor", email: "supervisor@example.test", role: "SUPERVISOR" };
const team = { id: 1, name: "Demo Team A", members: [student], supervisors: [supervisor] };
const title = "Prototype milestone " + "LongUnbrokenTitle".repeat(4);
const milestone = { id: 7, teamId: 1, title, description: "Review the prototype and supporting documentation. " + "longunbrokentext".repeat(18), dueAt,
  lateUntil: null, closedAt: null, closedBy: null, window: "OPEN", teamStatus: "SUBMITTED" };
const submission = { id: 8, milestoneId: 7, version: 2, title: "Prototype version 2", description: "Synthetic review sample.",
  link: "https://example.test/" + "longurl".repeat(35), submittedAt, submittedBy: student, late: false };
const feedback = { id: 1, text: "Nice progress. Please expand the test evidence.", author: supervisor, createdAt: submittedAt, version: 2 };
const pagination = { page: 1, pageSize: 50, total: 1 };

async function stub(page: Page, role: "STUDENT" | "SUPERVISOR") {
  const user = role === "STUDENT" ? student : supervisor;
  await page.addInitScript(({ key }) => sessionStorage.setItem(key, "visual-fixture-token"), { key: TOKEN_KEY });
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const responses: Record<string, unknown> = {
      "/api/auth/me": { user },
      "/api/teams": { teams: [team] },
      "/api/teams/mine": { team },
      "/api/teams/1": { team },
      "/api/teams/1/member-candidates": { students: [{ id: 3, name: "Demo Candidate" }], page: 1, hasMore: false },
      "/api/teams/1/milestones": { milestones: [milestone], ...pagination },
      "/api/milestones/7/submission": { milestone, submission },
      "/api/milestones/7/submissions": { submissions: [{ ...submission, id: 9, version: 1, title: "Prototype version 1" }] },
      "/api/submissions/8/feedback": { feedback: [feedback] },
      "/api/submissions/9/feedback": { feedback: [] },
      "/api/milestones/7/grade": { grade: role === "STUDENT" ? { released: true, score: 85 } : { released: true, score: 85, draftScore: 85, releasedAt: submittedAt } },
      "/api/teams/1/progress": { team, rows: [{ milestoneId: 7, title, dueAt, window: "OPEN", teamStatus: "SUBMITTED", latest: { version: 2, late: false, submittedAt }, feedbackStatus: "RECEIVED", grade: { released: true, score: 85 } }], ...pagination },
      "/api/overview": { rows: [{ milestoneId: 7, teamId: 1, teamName: team.name, title, dueAt, window: "OPEN", submissionState: "SUBMITTED", feedbackState: "RECEIVED", latestVersion: 2 }], ...pagination, filters: { team: null, state: [] } },
    };
    // Unknown endpoints or attempted mutations fail; fixtures are read-only.
    if (route.request().method() !== "GET" || !(path in responses)) {
      await route.fulfill({ status: 500, json: { error: { code: "FIXTURE_MISS", message: path } } });
      return;
    }
    await route.fulfill({ json: responses[path] });
  });
}

async function noOverflow(page: Page) {
  const sizes = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(sizes.scroll, `horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(sizes.width + 1);
}

function contrast(a: string, b: string) {
  const luminance = (color: string) => {
    const raw = color.trim().replace(/^#/, "");
    const hex = raw.length === 3 ? [...raw].map(c => c + c).join("") : raw;
    const channels = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  };
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

async function themeContrast(page: Page) {
  const pairs = [["--text", "--surface"], ["--muted", "--surface-tint"], ["--accent", "--bg"], ["--on-accent", "--accent"],
    ["--danger", "--danger-bg"], ["--success", "--success-bg"], ["--warning", "--warning-bg"],
    ["--sidebar-text", "--sidebar-active"], ["--sidebar-muted", "--sidebar"]];
  const values = await page.evaluate(names => Object.fromEntries(names.map(name => [name, getComputedStyle(document.documentElement).getPropertyValue(name)])), pairs.flat());
  for (const [a, b] of pairs) expect(contrast(values[a], values[b]), `${a} vs ${b}`).toBeGreaterThanOrEqual(4.5);
}

const profiles = [
  { width: 1440, height: 900 }, { width: 820, height: 900 }, { width: 390, height: 844 },
];

for (const viewport of profiles) for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${viewport.width}px ${colorScheme}`, () => {
    test.use({ viewport, colorScheme, reducedMotion: "reduce" });

    test("sign-in validation, theme and keyboard focus", async ({ page }, info) => {
      await page.route("**/api/**", route => route.abort());
      await page.goto("/login");
      await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
      await expect(page.locator("html")).toHaveCSS("color-scheme", colorScheme);
      await themeContrast(page);
      await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCSS("transition-duration", "0s");
      await page.keyboard.press("Tab");
      await expect(page.getByLabel("Email", { exact: true })).toBeFocused();
      await expect(page.getByLabel("Email", { exact: true })).toHaveCSS("outline-style", "solid");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await expect(page.getByText("Enter your password.")).toBeVisible();
      await noOverflow(page);
      await page.screenshot({ path: info.outputPath("login.png"), fullPage: true });
    });

    for (const role of ["STUDENT", "SUPERVISOR"] as const) {
      test(`${role} responsive navigation and all populated views`, async ({ page }, info) => {
        await stub(page, role);
        const routes = role === "STUDENT"
          ? [["/", "Home", "home"], ["/team", "My team", "team"], ["/milestones", "Milestones", "milestones"], ["/milestones/7", title, "detail"], ["/progress", "Progress", "progress"]]
          : [["/", "Home", "home"], ["/teams", "My teams", "teams"], ["/teams/1/manage", "Manage Demo Team A", "manage"], ["/milestones", "Milestones", "milestones"], ["/teams/1/milestones", "Milestones", "team-milestones"], ["/milestones/7", title, "detail"], ["/overview", "Overview", "overview"]];
        for (const [path, heading, label] of routes) {
          await page.goto(path);
          await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
          await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
          await expect(page.getByRole("link", { name: role === "STUDENT" ? "Progress" : "Overview", exact: true })).toBeVisible();
          if (label === "detail") {
            await expect(page.getByText(feedback.text, { exact: true })).toBeVisible();
            await expect(page.getByText(role === "STUDENT" ? "85 / 100" : "Published: 85 / 100", { exact: true })).toBeVisible();
          } else if (label === "progress" || label === "overview") {
            await expect(page.getByRole("table")).toBeVisible();
          } else if (label === "manage") {
            await expect(page.getByRole("button", { name: "Add student" })).toBeVisible();
          } else if (label === "team") {
            await expect(page.getByRole("link", { name: "View team milestones" })).toBeVisible();
          } else if (label === "teams") {
            await expect(page.getByRole("link", { name: "Manage Demo Team A" })).toBeVisible();
          } else if (["milestones", "team-milestones"].includes(label)) {
            await expect(page.getByRole("link", { name: title, exact: true })).toBeVisible();
          }
          await expect(page.getByRole("alert")).toHaveCount(0);
          await noOverflow(page);
          await page.getByRole("link", { name: "Milestones", exact: true }).focus();
          await expect(page.getByRole("link", { name: "Milestones", exact: true })).toHaveCSS("outline-style", "solid");
          await page.getByRole("link", { name: "Milestones", exact: true }).evaluate((link: HTMLElement) => link.blur());
          await page.screenshot({ path: info.outputPath(`${label}.png`), fullPage: true });
        }
        // Explicit empty/error states of the dashboard, separate from the populated journey.
        const endpoint = role === "STUDENT" ? "**/api/teams/1/progress?*" : "**/api/overview?*";
        const dashboard = role === "STUDENT" ? "/progress" : "/overview";
        await page.route(endpoint, route => route.fulfill({ json: { team, rows: [], page: 1, pageSize: 50, total: 0, filters: { team: null, state: [] } } }));
        await page.goto(dashboard);
        await expect(page.getByText("No milestones yet", { exact: true })).toHaveClass("empty-state");
        await noOverflow(page);
        await page.screenshot({ path: info.outputPath("dashboard-empty.png"), fullPage: true });
        await page.route(endpoint, route => route.fulfill({ status: 500, json: { error: { code: "FIXTURE_ERROR", message: "Unavailable" } } }));
        await page.goto(dashboard);
        await expect(page.getByRole("alert")).toContainText(role === "STUDENT" ? "Could not load progress." : "Could not load the overview.");
        await expect(page.getByRole("button", { name: "Retry", exact: true })).toBeVisible();
        await noOverflow(page);
        await page.screenshot({ path: info.outputPath("dashboard-error.png"), fullPage: true });
      });
    }
  });
}
