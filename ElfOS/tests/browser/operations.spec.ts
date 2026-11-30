import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function advance(page: Page, count = 1) {
  for (let i = 0; i < count; i++) {
    const button = page.getByRole("button", {
      name: "Advance simulation 5 minutes",
      exact: true,
    });
    await expect(button).toBeEnabled();
    await button.click();
    await expect(button).toBeEnabled();
  }
}
async function saved(page: Page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("elfos.scenario.v1")!),
  );
}
async function releaseHarbor(page: Page) {
  await page.locator(".mission-tab").filter({ hasText: "SL-028" }).click();
  await page
    .getByRole("button", {
      name: "Cancel undispatched mission · release 160 gifts",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Cancel mission & release gifts",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("create a real delivery, release its allocation, complete it, persist and replay the journey", async ({
  page,
}) => {
  const errors: string[] = [],
    requests: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/#control");
  await releaseHarbor(page);
  await page
    .getByRole("button", { name: "+ Create mission", exact: true })
    .click();
  const form = page.getByRole("dialog");
  await expect(form).toContainText("160 gifts available to allocate");
  await form
    .getByLabel("Mission name", { exact: true })
    .fill("Gingerbread evening express");
  await form.getByLabel("Gift allocation", { exact: true }).fill("161");
  await expect(
    form.getByRole("button", { name: "Create mission", exact: true }),
  ).toBeDisabled();
  await form.getByLabel("Gift allocation", { exact: true }).fill("80");
  await form
    .getByRole("combobox", { name: "Optional crew", exact: true })
    .selectOption("comet");
  await form
    .getByRole("button", { name: "Create mission", exact: true })
    .click();
  await expect(form).toHaveCount(0);
  await expect(page.locator(".mission-detail h2")).toHaveText(
    "Gingerbread evening express",
  );
  const id = (await saved(page)).missions.at(-1).id;
  await page
    .getByRole("button", { name: "Dispatch mission", exact: true })
    .click();
  await advance(page, 8);
  expect((await saved(page)).missions.at(-1).status).toBe("completed");
  await page
    .getByRole("button", { name: "North Pole Overview", exact: true })
    .click();
  await expect(page.getByTestId("dashboard-delivered")).toContainText("1,000");
  await page
    .getByRole("button", { name: "Operations Log", exact: true })
    .click();
  await page.getByRole("slider", { name: "Replay timeline" }).press("Home");
  await expect(page.locator(".replay-caption")).toContainText("740");
  expect(
    (await saved(page)).missions.find((m: { id: string }) => m.id === id)
      .status,
  ).toBe("completed");
  await page
    .getByRole("button", { name: "Return to current", exact: true })
    .click();
  await page.reload();
  expect((await saved(page)).missions.at(-1).status).toBe("completed");
  await page
    .getByRole("button", { name: "Reset demo scenario", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reset scenario", exact: true })
    .click();
  await expect(page.getByTestId("dashboard-delivered")).toContainText("740");
  expect((await saved(page)).missions).toHaveLength(5);
  expect(errors).toEqual([]);
  if (process.env.TEST_ENGINE === "local")
    expect(
      requests.filter((u) => new URL(u).pathname.startsWith("/api/")),
    ).toEqual([]);
});

test("Headquarters profiles, crew repositioning, real movement, arrival and mission assignment", async ({
  page,
}) => {
  await page.goto("/#headquarters");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Elf Headquarters",
  );
  await page.locator(".crew-card").filter({ hasText: "Copper Bells" }).click();
  await page
    .locator(".crew-member-list")
    .getByRole("button", { name: /Hazel/ })
    .click();
  await expect(page.locator(".elf-story")).toContainText(
    "ribbon, timber and wishes",
  );
  await expect(page.locator(".crew-operations")).toContainText(
    "10 min · 2/100 exposure",
  );
  await page
    .getByRole("button", { name: "Start crew repositioning", exact: true })
    .click();
  await expect(page.locator(".movement-brief")).toContainText(
    "10 min remaining",
  );
  const unit = page.getByRole("button", {
    name: "Inspect crew Copper Bells",
    exact: true,
  });
  const before = await unit.getAttribute("transform");
  await advance(page);
  await expect.poll(() => unit.getAttribute("transform")).not.toBe(before);
  await expect(
    page.getByRole("button", {
      name: "Stop repositioning at checkpoint",
      exact: true,
    }),
  ).toBeDisabled();
  await advance(page);
  await expect(page.locator(".movement-brief")).toHaveCount(0);
  expect(
    (await saved(page)).teams.find((t: { id: string }) => t.id === "copper")
      .node,
  ).toBe("depot");
  await page.screenshot({
    path: "artifacts/phase3-1/crew-arrival.png",
    fullPage: true,
  });
  await page.locator(".crew-card").filter({ hasText: "Comet Crew" }).click();
  await page
    .getByRole("combobox", { name: "Eligible mission", exact: true })
    .selectOption("SL-021");
  await page
    .getByRole("button", { name: "Assign crew to mission", exact: true })
    .click();
  await expect(page.locator(".crew-operations")).toContainText(
    "The Bellhaven run",
  );
  await expect(
    page.getByRole("button", { name: "Start crew repositioning", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Open assigned mission", exact: true })
    .click();
  await expect(page.locator(".assigned-crew")).toContainText("Comet Crew");
});

test("fleet preview becomes stale, recalculates and applies distinct reservations without delivering gifts", async ({
  page,
}) => {
  await page.goto("/#intelligence");
  const optimizer = page.getByRole("region", {
    name: "Global Christmas Optimizer",
    exact: true,
  });
  await optimizer
    .getByRole("button", { name: "Preview fleet plan", exact: true })
    .click();
  await expect(optimizer).toContainText("2 mission plans · 400 gifts to carry");
  await advance(page);
  await expect(optimizer).toContainText("Preview out of date");
  await expect(
    optimizer.getByRole("button", {
      name: "Apply coordinated plan",
      exact: true,
    }),
  ).toBeDisabled();
  await optimizer
    .getByRole("button", { name: "Recalculate fleet plan", exact: true })
    .click();
  await optimizer
    .getByRole("button", { name: "Inspect proposed route", exact: true })
    .first()
    .click();
  await expect(optimizer.locator(".world-svg")).toHaveAttribute(
    "viewBox",
    "0 0 1000 700",
  );
  await optimizer
    .getByRole("button", { name: "Apply coordinated plan", exact: true })
    .click();
  await expect(optimizer.locator(".fleet-preview")).toHaveCount(0);
  const state = await saved(page),
    planned = state.missions.filter(
      (m: { status: string }) => m.status === "planned",
    );
  expect(new Set(planned.map((m: { teamId: string }) => m.teamId)).size).toBe(
    2,
  );
  expect(planned.every((m: { confirmed: boolean }) => m.confirmed)).toBe(true);
  expect(
    state.missions
      .filter((m: { status: string }) => m.status === "completed")
      .reduce((n: number, m: { gifts: number }) => n + m.gifts, 0),
  ).toBe(740);
});

test("new workspaces and plan dialogs satisfy accessibility checks", async ({
  page,
}) => {
  test.setTimeout(60000);
  for (const view of ["headquarters", "intelligence", "control"]) {
    await page.goto("/#" + view);
    await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
    if (view === "intelligence")
      await page
        .getByRole("button", { name: "Preview fleet plan", exact: true })
        .click();
    if (view === "control")
      await page
        .getByRole("button", { name: "+ Create mission", exact: true })
        .click();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      result.violations,
      view +
        JSON.stringify(
          result.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
        ),
    ).toEqual([]);
  }
});

test("mobile headquarters, mission planner and optimizer stay within the viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const view of ["headquarters", "intelligence", "control"]) {
    await page.goto("/#" + view);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (view === "intelligence") {
      await page
        .getByRole("button", { name: "Preview fleet plan", exact: true })
        .click();
      await expect(page.locator(".fleet-preview")).toBeVisible();
    }
    if (view === "control") {
      await page
        .getByRole("button", { name: "+ Create mission", exact: true })
        .click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: "artifacts/phase3-1/mobile-" + view + "-interactive.png",
      fullPage: true,
    });
  }
});
