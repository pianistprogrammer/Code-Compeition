import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { initialScenario } from "../../shared/engine";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const click = async (page: Page, name: string) => button(page, name).click();
async function nav(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: new RegExp("^" + name + "(?: [0-9]+)?$") })
    .click();
  const headings: Record<string, string> = {
    "North Pole Overview": "A little wonder.",
    "Sleigh Control": "Sleigh Control",
    "Elf Headquarters": "Elf Headquarters",
    "North Star": "Follow your North Star",
    "Operations Log": "Every decision leaves a trail",
  };
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    headings[name],
  );
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
}
async function advance(page: Page, n = 1) {
  for (let i = 0; i < n; i++) {
    await click(page, "Advance simulation 5 minutes");
    await expect(button(page, "Advance simulation 5 minutes")).toBeEnabled();
  }
}
const selectMission = async (page: Page, id: string) =>
  page.locator(".mission-tab").filter({ hasText: id }).click();
async function incident(page: Page, label: string) {
  await click(page, "Simulate an incident");
  await page
    .locator(".crisis-options")
    .getByRole("button", { name: new RegExp("^" + label + " ") })
    .click();
  await click(page, "Introduce incident");
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("elfos.scenario.v1")!));
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  (page as Page & { auditErrors: string[] }).auditErrors = errors;
});
test.afterEach(async ({ page }) => {
  expect((page as Page & { auditErrors: string[] }).auditErrors).toEqual([]);
});

test("F01/F07 full fleet: conditional estimates, physical cargo gating, 1320 delivered and completion copy", async ({
  page,
}) => {
  await page.goto("/#intelligence");
  await click(page, "Preview fleet plan");
  const harbor = page.locator(".fleet-row").filter({ hasText: "SL-028" });
  await expect(harbor).toContainText("18:58");
  await expect(harbor).toContainText("22 min");
  await click(page, "Apply coordinated plan");
  await expect(page.locator(".fleet-preview")).toHaveCount(0);
  await nav(page, "Sleigh Control");
  await selectMission(page, "SL-028");
  await expect(button(page, "Dispatch mission")).toBeEnabled();
  await expect(page.locator(".delivery-estimate")).toContainText("18:36");
  await selectMission(page, "SL-021");
  await click(page, "Dispatch mission");
  await expect(button(page, "Mission underway")).toBeVisible();
  await selectMission(page, "SL-028");
  await expect(button(page, "Dispatch mission")).toBeDisabled();
  await expect(page.locator(".delivery-estimate")).toContainText("18:58");
  await expect(page.locator(".delivery-estimate")).toContainText(
    "Production wait: 22 min",
  );
  await click(page, "Compare recovery routes");
  await expect(
    page.getByRole("dialog").locator(".delivery-estimate"),
  ).toContainText("18:58");
  await click(page, "Close dialog");
  await nav(page, "North Star");
  await expect(
    page.locator(".recommendation").filter({ hasText: "SL-028" }),
  ).toContainText("Production wait: 22 min");
  await nav(page, "Sleigh Control");
  await selectMission(page, "SL-028");
  await advance(page, 5);
  await expect(button(page, "Dispatch mission")).toBeEnabled();
  await expect(page.locator(".delivery-estimate")).toContainText("19:01");
  await click(page, "Dispatch mission");
  await expect(button(page, "Mission underway")).toBeVisible();
  await advance(page, 8);
  await nav(page, "North Pole Overview");
  await expect(page.getByTestId("dashboard-delivered")).toContainText("1,320");
  await expect(page.locator(".readiness-main")).toContainText(
    "Every planned wish delivered.",
  );
  await expect(page.locator(".readiness-main")).toContainText("0 outstanding");
  await expect(page.locator(".hero-readiness")).toContainText(
    "0 missions underway",
  );
  await expect(button(page, "Review recovery plan")).toHaveCount(0);
  await click(page, "Review delivery history");
  await expect(
    page.getByRole("heading", { name: "Every decision leaves a trail." }),
  ).toBeVisible();
  await nav(page, "North Star");
  await click(page, "Preview fleet plan");
  await expect(page.locator(".fleet-preview")).toContainText(
    "No unfinished deliveries remain",
  );
  await expect(button(page, "Apply coordinated plan")).toBeDisabled();
  await nav(page, "North Pole Overview");
  await expect(page.locator(".readiness-main")).toContainText("0 outstanding");
  await page.screenshot({
    path: "artifacts/phase3-2/completed-overview.png",
    fullPage: true,
  });
});

test("F03/F04/F06 compound custom mission: replacement travel, partial plan, deadline review and persisted state", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/#headquarters");
  await page.locator(".crew-card").filter({ hasText: "Copper Bells" }).click();
  await click(page, "Start crew repositioning");
  await expect(page.locator(".movement-brief")).toBeVisible();
  await advance(page, 2);
  await expect(page.locator(".crew-operations")).toContainText(
    "Ribbon Depot · current checkpoint",
  );
  await nav(page, "Sleigh Control");
  await selectMission(page, "SL-028");
  await click(page, "Cancel undispatched mission · release 160 gifts");
  await click(page, "Cancel mission & release gifts");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await click(page, "+ Create mission");
  const form = page.getByRole("dialog");
  await form
    .getByLabel("Mission name", { exact: true })
    .fill("The Christmas Express");
  await form
    .getByRole("combobox", { name: "Origin checkpoint", exact: true })
    .selectOption("depot");
  await form
    .getByRole("combobox", { name: "Destination", exact: true })
    .selectOption("harbor");
  await form.getByLabel("Gift allocation", { exact: true }).fill("0160");
  await form.getByLabel("Gift allocation", { exact: true }).blur();
  await expect(form.getByLabel("Gift allocation", { exact: true })).toHaveValue(
    "160",
  );
  await form
    .getByRole("combobox", { name: "Deadline · North Pole time", exact: true })
    .selectOption("1200");
  await form
    .getByRole("combobox", { name: "Optional crew", exact: true })
    .selectOption("copper");
  await click(page, "Create mission");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const id = (await saved(page)).missions.at(-1).id;
  await incident(page, "Roadblock");
  await click(page, "Compare recovery routes");
  await expect(page.getByRole("dialog")).toContainText("Frostbridge");
  await click(page, "Approve recovery plan");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await incident(page, "Blizzard front");
  await expect(page.locator(".route-numbers")).toContainText("50 min");
  await expect(page.locator(".mission-warning")).toContainText(
    "Route approval requires review",
  );
  await page
    .locator(".filter-tabs")
    .getByRole("button", { name: /^Attention/ })
    .click();
  await expect(
    page.locator(".mission-tab").filter({ hasText: id }),
  ).toBeVisible();
  await expect(
    page.locator('[data-route-state="awaiting-review"]'),
  ).toHaveCount(1);
  await incident(page, "Crew unavailable");
  await expect(page.locator(".assigned-crew .live-dot")).toHaveCSS(
    "background-color",
    "rgb(172, 69, 69)",
  );
  await nav(page, "North Pole Overview");
  const copper = page.locator(".crew-row").filter({ hasText: "Copper Bells" });
  await expect(copper).toContainText("Unavailable");
  await expect(copper.locator(".availability")).toHaveCSS(
    "background-color",
    "rgb(172, 69, 69)",
  );
  await nav(page, "North Star");
  await click(page, "Preview fleet plan");
  await expect(page.locator(".fleet-summary")).toContainText(
    "1 mission plan · 160 gifts",
  );
  await expect(page.locator(".fleet-summary")).toContainText(
    "1 unresolved constraint.",
  );
  await expect(
    page.locator(".fleet-row").filter({ hasText: id }),
  ).toContainText("Reposition Comet Crew for 11 min");
  await click(page, "Apply coordinated plan");
  await expect(page.locator(".fleet-preview")).toHaveCount(0);
  const rec = page.locator(".recommendation").filter({ hasText: id });
  await expect(rec).toContainText("Reserved crew repositioning");
  await expect(rec).not.toContainText("Assigned crew unavailable");
  await rec.getByText("Preview recommended route", { exact: true }).click();
  await expect(rec.locator(".delivery-estimate")).toContainText("19:11");
  await page.screenshot({
    path: "artifacts/phase3-2/replacement-recommendation.png",
    fullPage: true,
  });
  await rec
    .getByRole("button", { name: "Review The Christmas Express", exact: true })
    .click();
  await expect(button(page, "Dispatch mission")).toBeDisabled();
  await incident(page, "Urgent deadline");
  await expect(page.locator(".mission-facts")).toContainText("19:35");
  await expect(page.locator(".delivery-estimate")).toContainText(
    "24 min before deadline",
  );
  await click(page, "Simulation speed 4x");
  const snapshot = await saved(page);
  await page.reload();
  expect(await saved(page)).toEqual(snapshot);
  await expect(button(page, "Simulation speed 4x")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(button(page, "Resume simulation")).toBeVisible();
  await selectMission(page, id);
  await expect(page.locator(".assigned-crew")).toContainText("Repositioning");
  await advance(page, 3);
  await expect(button(page, "Dispatch mission")).toBeDisabled();
  await click(page, "Compare recovery routes");
  await click(page, "Approve recovery plan");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await click(page, "Dispatch mission");
  await expect(button(page, "Mission underway")).toBeVisible();
  await advance(page, 10);
  await expect(page.locator(".delivery-impact")).toContainText("160");
  await expect(page.locator(".delivery-impact")).toContainText("19:15");
});

test("F02 unsafe route references cannot be approved and no-route advice is explicit", async ({
  page,
}) => {
  await page.goto("/#control");
  await click(page, "Compare recovery routes");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Fastest approach/ })
    .click();
  await expect(page.locator(".unsafe-plan")).toContainText("Unsafe");
  await expect(button(page, "Approve recovery plan")).toBeDisabled();
  await click(page, "Close dialog");
  const state = initialScenario();
  state.roads.forEach((r) => (r.threat = 65));
  await page.evaluate(
    (s) => localStorage.setItem("elfos.scenario.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/#intelligence");
  await page.reload();
  const rec = page.locator(".recommendation").filter({ hasText: "SL-021" });
  await expect(rec).toContainText("No acceptable route");
  await expect(
    rec.getByRole("button", { name: "Approve this recommendation" }),
  ).toHaveCount(0);
});

test("F05 safe late recommendation explains timing without unrelated incident resolution", async ({
  page,
}) => {
  const s = initialScenario();
  s.missions.find((m) => m.id === "SL-028")!.deadline = 1090;
  await page.addInitScript(
    (s) => localStorage.setItem("elfos.scenario.v1", JSON.stringify(s)),
    s,
  );
  await page.goto("/#intelligence");
  const rec = page.locator(".recommendation").filter({ hasText: "SL-028" });
  await expect(rec).toContainText("3/100 peak exposure");
  await expect(rec).toContainText("after the deadline");
  await expect(rec).not.toContainText("lifting the incident");
});

test("route review remains in Attention after incident resolution and clears only on approval", async ({
  page,
}) => {
  await page.goto("/#control");
  await selectMission(page, "SL-028");
  await incident(page, "Blizzard front");
  await expect(page.locator(".mission-warning")).toContainText(
    "Route approval requires review",
  );
  await nav(page, "North Star");
  await page
    .locator(".incident-row")
    .filter({ hasText: "Blizzard front" })
    .getByRole("button", { name: "Resolve incident", exact: true })
    .click();
  await expect(
    page.locator(".incident-row").filter({ hasText: "Blizzard front" }),
  ).toHaveCount(0);
  await nav(page, "Sleigh Control");
  await selectMission(page, "SL-028");
  await expect(page.locator(".mission-warning")).toContainText(
    "Route approval requires review",
  );
  await click(page, "Compare recovery routes");
  await click(page, "Approve recovery plan");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".mission-warning")).toHaveCount(0);
  await expect(page.locator('[data-route-state="approved"]')).toHaveCount(1);
});

test("speed persists, invalid preferences fall back, reset retains preference and pauses", async ({
  page,
}) => {
  await page.goto("/");
  await click(page, "Simulation speed 10x");
  await click(page, "Advance simulation 5 minutes");
  await page.reload();
  await expect(button(page, "Simulation speed 10x")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".simulation-time")).toContainText("18:05");
  await expect(button(page, "Resume simulation")).toBeVisible();
  await click(page, "Reset demo scenario");
  await click(page, "Reset scenario");
  await expect(page.locator(".simulation-time")).toContainText("18:00");
  await expect(button(page, "Simulation speed 10x")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.evaluate(() => localStorage.setItem("elfos.speed.v1", "99"));
  await page.reload();
  await expect(button(page, "Simulation speed 1x")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

for (const kind of [
  "invalid JSON",
  "unknown version",
  "missing required crew",
  "overdrawn cargo",
]) {
  test("saved state recovery: " + kind, async ({ page }) => {
    const s = initialScenario();
    let data: string;
    if (kind === "invalid JSON") data = "{broken";
    else if (kind === "unknown version")
      data = JSON.stringify({ ...s, version: 99 });
    else if (kind === "missing required crew")
      data = JSON.stringify({
        ...s,
        teams: s.teams.filter((t) => t.id !== "copper"),
      });
    else {
      s.batches.forEach((b) => (b.ready = 0));
      data = JSON.stringify(s);
    }
    await page.addInitScript(
      (data) => localStorage.setItem("elfos.scenario.v1", data),
      data,
    );
    await page.goto("/");
    await expect(page.getByTestId("dashboard-delivered")).toContainText("740");
    await expect(page.getByRole("alert")).toContainText(
      "saved scenario could not be restored",
    );
    await click(page, "Reset demo scenario");
    await click(page, "Reset scenario");
    expect((await saved(page)).version).toBe(1);
  });
}

test("search actions, no-results feedback, notifications and replay mutation controls", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("ControlOrMeta+k");
  await page
    .getByRole("textbox", { name: "Search commands and missions" })
    .fill("zzznomatch");
  await expect(page.getByRole("dialog")).toContainText("No matching");
  await page
    .getByRole("textbox", { name: "Search commands and missions" })
    .fill("incident");
  await click(page, "Simulate an incident");
  await expect(page.getByRole("dialog")).toContainText("Introduce incident");
  await click(page, "Cancel");
  await click(page, "Open operational notifications");
  await expect(page.locator(".incident-panel")).toContainText(
    "Goblin activity at Frostbridge",
  );
  await advance(page);
  await nav(page, "Operations Log");
  await page.getByRole("slider", { name: "Replay timeline" }).press("Home");
  const snapshot = await saved(page);
  await page.keyboard.press("ControlOrMeta+k");
  await page
    .getByRole("textbox", { name: "Search commands and missions" })
    .fill("incident");
  await click(page, "Simulate an incident");
  await expect(page.getByRole("dialog")).toContainText("Replay is read only");
  await expect(button(page, "Introduce incident")).toBeDisabled();
  await click(page, "Cancel");
  expect(await saved(page)).toEqual(snapshot);
  await click(page, "Return to current");
  await expect(button(page, "Advance simulation 5 minutes")).toBeEnabled();
});

test("Jerry preview-before-approval and guided rescue retain Bellhaven recording values", async ({
  page,
}) => {
  await page.goto("/");
  await click(page, "Guided rescue ~3 min");
  const guide = page.getByRole("region", {
    name: "Guided rescue",
    exact: true,
  });
  await guide
    .getByRole("button", { name: "Inspect Bellhaven", exact: true })
    .click();
  await guide
    .getByRole("button", { name: "Open North Star", exact: true })
    .click();
  await click(page, "Close guided rescue");
  const rec = page.locator(".recommendation").filter({ hasText: "SL-021" });
  await rec.getByText("Preview recommended route", { exact: true }).click();
  await expect(rec).toContainText("12");
  await rec
    .getByRole("button", { name: "Review The Bellhaven run", exact: true })
    .click();
  await click(page, "Compare recovery routes");
  await expect(page.locator(".comparison-current")).toContainText("76/100");
  await expect(page.locator(".comparison-current")).toContainText("24 min");
  await expect(page.locator(".comparison-proposed")).toContainText("32 min");
  await expect(page.locator(".comparison-proposed")).toContainText("12/100");
  await click(page, "Approve recovery plan");
  await page
    .getByLabel("Available crew", { exact: true })
    .selectOption("comet");
  await click(page, "Assign");
  await expect(button(page, "Dispatch mission")).toBeEnabled();
  await click(page, "Dispatch mission");
  await expect(button(page, "Mission underway")).toBeVisible();
  await advance(page, 7);
  await expect(page.locator(".delivery-impact")).toContainText("18:32");
  await expect(page.locator(".delivery-impact")).toContainText("13 min early");
  await nav(page, "North Pole Overview");
  await expect(page.getByTestId("dashboard-delivered")).toContainText("1,160");
  await expect(button(page, "Review delivery plans")).toBeVisible();
  await expect(page.locator(".night-phase")).toContainText(
    "Deliveries finding their homes",
  );
});

test("timing and unsafe comparison remain readable and accessible on desktop/mobile", async ({
  page,
}) => {
  test.setTimeout(60000);
  for (const [width, height] of [
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/#control");
    await click(page, "Compare recovery routes");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Fastest approach/ })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    await page.screenshot({
      path: "artifacts/phase3-2/unsafe-comparison-" + width + ".png",
      fullPage: true,
    });
    await click(page, "Close dialog");
  }
});
