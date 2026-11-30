import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("map layers, road conditions, locations, and crews are inspectable", async ({
  page,
}) => {
  await page.goto("/#control");
  const map = page.locator(".control-map-panel");
  await map
    .getByRole("button", {
      name: "Inspect road North Pole — Pinewatch",
      exact: true,
    })
    .focus();
  await page.keyboard.press("Enter");
  const inspector = map.getByRole("region", { name: "Map inspection" });
  await expect(inspector).toContainText("9m");
  await expect(inspector).toContainText("SL-021");
  await map.getByRole("button", { name: "Close map inspection" }).click();
  await map.getByRole("button", { name: "Map layers", exact: true }).click();
  await map.getByLabel("Delivery routes", { exact: true }).uncheck();
  await expect(
    map.getByRole("button", {
      name: "Inspect road North Pole — Pinewatch",
      exact: true,
    }),
  ).toBeHidden();
  await map.getByLabel("Goblin threats", { exact: true }).uncheck();
  await expect(
    map.getByRole("button", {
      name: "Inspect threat on Pinewatch — Frostbridge",
    }),
  ).toHaveCount(0);
  await map.getByLabel("Risk visualization", { exact: true }).check();
  await map.getByRole("button", { name: "Map layers", exact: true }).click();
  await map
    .getByRole("button", { name: "Inspect North Pole", exact: true })
    .click();
  await inspector
    .getByRole("button", { name: "Comet Crew", exact: true })
    .click();
  await expect(inspector).toContainText("Juniper");
  await expect(inspector).toContainText("Available");
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });
  await page.screenshot({
    path: "artifacts/phase3-1/map-inspection.png",
    fullPage: true,
  });
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test("North Star approves a real plan and completion retains its recorded impact", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#intelligence");
  const card = page.locator(".recommendation").first();
  await card.getByText("Preview recommended route", { exact: true }).click();
  await expect(card.locator(".preview-map")).toBeVisible();
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });
  await page.screenshot({
    path: "artifacts/phase3-1/intelligence-preview.png",
    fullPage: true,
  });
  await card
    .getByRole("button", { name: "Approve this recommendation", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Sleigh Control.", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await page
    .getByRole("button", { name: "Dispatch mission", exact: true })
    .click();
  for (let i = 0; i < 7; i++) {
    await page
      .getByRole("button", {
        name: "Advance simulation 5 minutes",
        exact: true,
      })
      .click();
    await expect(page.locator(".simulation-time")).toContainText(
      "18:" + String((i + 1) * 5).padStart(2, "0"),
    );
  }
  const impact = page.getByRole("region", {
    name: "Delivery impact for SL-021",
  });
  await expect(impact).toContainText("240");
  await expect(impact).toContainText("18:32");
  await expect(impact).toContainText("13 min early");
  await expect(impact).toContainText("Comet Crew");
  await expect(impact.locator(".impact-plan-numbers")).toContainText("76");
  await expect(impact.locator(".impact-plan-numbers")).toContainText("12");
  await page
    .getByRole("button", { name: "Dismiss delivery notification" })
    .click();
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });
  await page.screenshot({
    path: "artifacts/phase3-1/delivery-impact.png",
    fullPage: true,
  });
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page
    .getByRole("button", { name: "Operations Log", exact: true })
    .click();
  await page.getByRole("slider", { name: "Replay timeline" }).focus();
  await page.getByRole("slider", { name: "Replay timeline" }).press("Home");
  await expect(page.locator(".replay-metric-strip")).toContainText("740");
  await expect(
    page.getByRole("region", { name: "Delivery impact for SL-021" }),
  ).toHaveCount(0);
  await page.getByLabel("Filter history by mission").selectOption("SL-021");
  await page
    .getByRole("button", { name: "Return to current", exact: true })
    .click();
  await expect(page.locator(".replay-metric-strip")).toContainText("1,160");
  await expect(
    page.getByRole("region", { name: "Delivery impact for SL-021" }),
  ).toContainText("76");
  expect(
    await page.locator(".replay-event-track button").count(),
  ).toBeGreaterThan(3);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });
  await page.screenshot({
    path: "artifacts/phase3-1/replay-outcome.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Sleigh Control", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Delivery impact for SL-021" }),
  ).toContainText("76");
  expect(errors).toEqual([]);
});

test("live controls move a real crew and reduced motion suppresses ambient animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".aurora-ribbons")).toHaveCSS(
    "animation-name",
    "none",
  );
  const unit = page.getByRole("button", {
    name: "Track Lanterns for Hollywick",
    exact: true,
  });
  const before = await unit.getAttribute("transform");
  await page
    .getByRole("button", { name: "Simulation speed 4x", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Resume simulation", exact: true })
    .click();
  await expect.poll(() => unit.getAttribute("transform")).not.toBe(before);
  await page
    .getByRole("button", { name: "Pause simulation", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Resume simulation", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".threat-pulse").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

for (const [kind, label, title] of [
  ["ambush", "Goblin ambush", "Goblin ambush"],
  ["blizzard", "Blizzard front", "Blizzard front"],
  ["roadblock", "Roadblock", "Roadblock reported"],
  ["unavailable", "Crew unavailable", "Crew unavailable"],
  ["deadline", "Urgent deadline", "Urgent delivery deadline"],
] as const) {
  test(
    "incident preview, application, and resolution: " + kind,
    async ({ page }) => {
      await page.goto("/#control");
      if (kind === "unavailable")
        await page.getByRole("button", { name: "Assign", exact: true }).click();
      await page
        .getByRole("button", { name: "Simulate an incident", exact: true })
        .click();
      await page
        .locator(".crisis-options")
        .getByRole("button", { name: new RegExp("^" + label + " ") })
        .click();
      const preview = page.getByRole("complementary", {
        name: "Incident preview",
      });
      await expect(preview).toContainText("Preview only.");
      if (kind === "roadblock")
        await expect(preview).toContainText("Closed after confirmation");
      if (kind === "blizzard")
        await expect(preview).toContainText("9 → 23 min");
      if (kind === "deadline")
        await expect(preview).toContainText("18:45 → 18:20");
      if (kind === "unavailable")
        await expect(preview).toContainText("Comet Crew");
      await page.evaluate(() => {
        window.scrollTo(0, 0);
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur();
      });
      await page.screenshot({
        path: "artifacts/phase3-1/incident-" + kind + ".png",
        fullPage: true,
      });
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page
        .getByRole("button", { name: "Introduce incident", exact: true })
        .click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      const incident = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("elfos.scenario.v1")!).incidents.at(-1),
      );
      expect(incident.kind).toBe(kind);
      expect(incident.resolved).toBe(false);
      if (kind === "unavailable") {
        await page
          .getByRole("button", { name: "Inspect North Pole", exact: true })
          .click();
        const inspector = page.getByRole("region", { name: "Map inspection" });
        await inspector
          .getByRole("button", { name: "Comet Crew", exact: true })
          .click();
        await expect(inspector).toContainText("Unavailable");
        await page
          .getByRole("button", { name: "Close map inspection" })
          .click();
      }
      await page.goto("/#intelligence");
      const row = page.locator(".incident-row").filter({
        has: page.getByRole("heading", { name: title, exact: true }),
      });
      await row
        .getByRole("button", { name: "Resolve incident", exact: true })
        .click();
      await expect(row).toHaveCount(0);
      expect(
        await page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("elfos.scenario.v1")!).incidents.at(
              -1,
            ).resolved,
        ),
      ).toBe(true);
    },
  );
}

test("optional guide follows real navigation and remains dismissible", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Guided rescue ~3 min", exact: true })
    .click();
  const guide = page.getByRole("region", {
    name: "Guided rescue",
    exact: true,
  });
  await expect(guide).toContainText("A promise to Bellhaven");
  await guide
    .getByRole("button", { name: "Inspect Bellhaven", exact: true })
    .click();
  await expect(guide).toContainText("Read the territory");
  await guide
    .getByRole("button", { name: "Open North Star", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Follow your North Star",
  );
  await guide.getByRole("button", { name: "Close guided rescue" }).click();
  await expect(guide).toHaveCount(0);
});
