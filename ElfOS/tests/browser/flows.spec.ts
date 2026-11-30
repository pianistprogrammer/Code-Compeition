import { test, expect } from "@playwright/test";
test("Bellhaven rescue, delivery accounting, and read-only replay", async ({
  page,
}) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A little wonder. A world to deliver." }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByTestId("dashboard-delivered")).toContainText("740");
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({ path: "artifacts/phase3-1/01-overview.png", fullPage: true });
  await page
    .getByRole("button", { name: "Review recovery plan", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Sleigh Control." }),
  ).toBeVisible();
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/phase3-1/02-sleigh-control.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Compare recovery routes", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Safer approach", { exact: true })).toBeVisible();
  await expect(page.locator(".comparison-proposed")).toContainText("32 min");
  await expect(page.locator(".comparison-proposed")).toContainText("12/100");
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/phase3-1/03-route-comparison.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Approve recovery plan", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Dispatch mission", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Dispatch mission", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Mission underway", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "North Pole Overview", exact: true })
    .click();
  await expect(page.getByTestId("dashboard-delivered")).toContainText("740");
  for (let i = 0; i < 7; i++) {
    const advance = page.getByRole("button", {
      name: "Advance simulation 5 minutes",
      exact: true,
    });
    await expect(advance).toBeEnabled();
    await advance.click();
    await expect(page.locator(".simulation-time")).toContainText(
      "18:" + String((i + 1) * 5).padStart(2, "0"),
    );
  }
  await expect(page.getByTestId("dashboard-delivered")).toContainText("1,160");
  await page
    .getByRole("button", { name: "Operations Log", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "The Bellhaven run completed",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("slider", { name: "Replay timeline" }).focus();
  await page.getByRole("slider", { name: "Replay timeline" }).press("Home");
  await expect(page.getByText("Recorded · read only")).toBeVisible();
  await expect(page.locator(".replay-caption")).toContainText("740");
  await page
    .getByRole("button", { name: "Return to current", exact: true })
    .click();
  await expect(page.locator(".replay-caption")).toContainText("1160");
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/phase3-1/04-operations-log.png",
    fullPage: true,
  });
  await page.reload();
  await page
    .getByRole("button", { name: "North Pole Overview", exact: true })
    .click();
  await expect(page.getByTestId("dashboard-delivered")).toContainText("1,160");
  expect(errors).toEqual([]);
  const origin = new URL(page.url()).origin;
  expect(requests.filter((url) => new URL(url).origin !== origin)).toEqual([]);
  const apiRequests = requests.filter((url) =>
    new URL(url).pathname.startsWith("/api/"),
  );
  if (process.env.TEST_ENGINE === "local") expect(apiRequests).toEqual([]);
  else {
    expect(apiRequests.some((url) => url.endsWith("/api/analyze"))).toBe(true);
    expect(apiRequests.some((url) => url.endsWith("/api/command"))).toBe(true);
  }
});
test("incidents alter the world, can be resolved, and reset is reliable", async ({
  page,
}) => {
  await page.goto("/#control");
  await page
    .getByRole("button", { name: "Simulate an incident", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Roadblock Close a road and find another way through.",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Introduce incident", exact: true })
    .click();
  await expect(
    page.getByText("Road closed on planned route", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Compare recovery routes", exact: true })
    .click();
  await expect(page.locator(".comparison-current")).toContainText(
    "Unavailable",
  );
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page
    .getByRole("button", { name: "Open operational notifications" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Roadblock reported", exact: true }),
  ).toBeVisible();
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/phase3-1/05-north-star.png",
    fullPage: true,
  });
  const roadblock = page.locator(".incident-row").filter({
    has: page.getByRole("heading", {
      name: "Roadblock reported",
      exact: true,
    }),
  });
  await roadblock
    .getByRole("button", { name: "Resolve incident", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Roadblock reported", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Reset demo scenario", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reset scenario", exact: true })
    .click();
  await expect(page.getByTestId("dashboard-delivered")).toContainText("740");
  await expect(page.locator(".simulation-time")).toContainText("18:00");
});
test("command palette, mission search, narrow screens, and keyboard navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/phase3-1/06-mobile-overview.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open command palette" }).click();
  await page
    .getByRole("textbox", { name: "Search commands and missions" })
    .fill("Harbor");
  await page
    .getByRole("button", { name: "Harbor of little wishes SL-028 · 160 gifts" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Harbor of little wishes", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search missions" })
    .fill("not a mission");
  await expect(
    page.getByText(
      "No missions match this view. Try another filter or search.",
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/phase3-1/07-mobile-control.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("button", { name: "Operations Log", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Every decision leaves a trail." }),
  ).toBeVisible();
});
