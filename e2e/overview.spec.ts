import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { signIn } from "./support";

// F-12 contract v0.3 TEST-12.1e: real Chromium, API and cpms_e2e database (E2E Overview Alpha and Beta).
test("TEST-12.1e Supervisor filters the overview to Missing, opens the row and comes back with the filter kept", async ({ page }) => {
  await signIn(page, "overview@e2e.test"); // shared helper (D-11)
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page).toHaveURL(/\/overview$/);

  const table = page.getByRole("table", { name: "Supervisor overview" });
  const rows = table.getByRole("row");
  await expect(rows).toHaveCount(4); // header + 3 milestones: Alpha by due date, then Beta
  await expect(rows.nth(1).getByRole("link", { name: "F12 missing milestone" })).toBeVisible();
  await expect(rows.nth(1).getByText("Missing", { exact: true })).toBeVisible();
  await expect(rows.nth(2).getByRole("link", { name: "F12 not due milestone" })).toBeVisible();
  await expect(rows.nth(2).getByText("Not due", { exact: true })).toBeVisible();
  await expect(rows.nth(3).getByText("E2E Overview Beta", { exact: true })).toBeVisible();
  await expect(rows.nth(3).getByText("Awaiting feedback", { exact: true })).toBeVisible();

  // click, not check(): the router applies the URL change in a transition, so the box is checked a moment later.
  await page.getByRole("checkbox", { name: "Missing", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Missing", exact: true })).toBeChecked();
  await expect(page).toHaveURL(/\/overview\?state=MISSING$/);
  await expect(rows).toHaveCount(2);
  await expect(page.getByText("Page 1 · 1 milestones")).toBeVisible();

  await rows.nth(1).getByRole("link", { name: "F12 missing milestone" }).click();
  await expect(page).toHaveURL(/\/milestones\/\d+$/);
  await expect(page.getByRole("heading", { name: "F12 missing milestone" })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/overview\?state=MISSING$/);
  await expect(page.getByRole("checkbox", { name: "Missing", exact: true })).toBeChecked();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1).getByRole("link", { name: "F12 missing milestone" })).toBeVisible();
});

test("TEST-13.1e Supervisor downloads the filtered overview and only the published grade", async ({ page }) => {
  await signIn(page, "overview@e2e.test");
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  const team = page.getByRole("main").getByRole("combobox");
  await expect(team.getByRole("option", { name: "E2E Overview Beta", exact: true })).toBeAttached();
  await team.selectOption({ label: "E2E Overview Beta" });
  await page.getByRole("checkbox", { name: "Awaiting feedback", exact: true }).click();
  await expect(page).toHaveURL(/team=\d+&state=AWAITING$/);
  const table = page.getByRole("table", { name: "Supervisor overview" });
  await expect(table.getByRole("row")).toHaveCount(2);
  const link = table.getByRole("link", { name: "F12 awaiting milestone" });
  const id = (await link.getAttribute("href"))?.split("/").at(-1);

  const button = page.getByRole("button", { name: "Download CSV", exact: true });
  await expect(button).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await button.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("cpms-progress.csv");
  const csv = await readFile(await download.path(), "utf8");
  const [headers, line, end] = csv.split("\r\n");
  expect(headers).toBe("\ufeffteam_id,team_name,milestone_id,milestone_title,due_at_utc,window,submission_state,feedback_state,latest_version,grade_released,grade_score");
  expect(line.split(",").slice(1, 4)).toEqual(["E2E Overview Beta", id, "F12 awaiting milestone"]);
  expect(line.split(",").slice(5)).toEqual(["OPEN", "SUBMITTED", "AWAITING", "1", "true", "0"]);
  expect(end).toBe("");
  expect(csv.split("\r\n")).toHaveLength(3);
});
