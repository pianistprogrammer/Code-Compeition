import { test, expect } from "@playwright/test";

test("atlas remains fitted or bounded through dragging, zoom, resize and reset", async ({
  page,
}) => {
  await page.goto("/#control");
  const svg = page.locator(".control-map-panel .world-svg");
  const box = async () =>
    svg.evaluate((el) => {
      const v = (el as SVGSVGElement).viewBox.baseVal;
      const r = el.getBoundingClientRect();
      return {
        x: v.x,
        y: v.y,
        w: v.width,
        h: v.height,
        ratio: r.width / r.height,
      };
    });
  const bounded = async () => {
    const b = await box();
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.x + b.w).toBeLessThanOrEqual(1000.001);
    expect(b.y + b.h).toBeLessThanOrEqual(700.001);
    expect(b.ratio).toBeCloseTo(10 / 7, 2);
  };
  async function drag(dx: number, dy: number) {
    await svg.scrollIntoViewIfNeeded();
    const r = (await svg.boundingBox())!;
    await page.mouse.move(r.x + r.width * 0.95, r.y + r.height * 0.85);
    await page.mouse.down();
    await page.mouse.move(
      r.x + r.width * 0.95 + dx,
      r.y + r.height * 0.85 + dy,
      { steps: 6 },
    );
    await page.mouse.up();
    await bounded();
  }
  for (const [x, y] of [
    [1500, 0],
    [-1500, 0],
    [0, 1500],
    [0, -1500],
  ])
    await drag(x, y);
  expect((await box()).w).toBe(1000);
  expect((await box()).x).toBe(0);
  for (let i = 0; i < 6; i++)
    await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Zoom in", exact: true }),
  ).toBeDisabled();
  for (const [x, y] of [
    [1500, 0],
    [-1500, 0],
    [0, 1500],
    [0, -1500],
    [-2000, -2000],
  ])
    await drag(x, y);
  for (const width of [1024, 390, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await bounded();
  }
  await page.getByRole("button", { name: "Reset map view" }).click();
  expect(await box()).toMatchObject({ x: 0, y: 0, w: 1000, h: 700 });
  await expect(
    page.getByRole("button", { name: "Zoom out", exact: true }),
  ).toBeDisabled();
  await page.goto("/");
  await page.locator(".compact-map .world-svg").waitFor();
  expect(
    await page.locator(".compact-map .world-svg").getAttribute("data-pannable"),
  ).toBe("false");
});

test("atlas selection uses geometry, keeps text unselected, and panels remain outside artwork", async ({
  page,
}) => {
  await page.goto("/#control");
  const map = page.locator(".control-map-panel");
  const landmark = map.getByRole("button", {
    name: "Inspect Gingerbread Grove",
    exact: true,
  });
  await landmark.locator(".map-label").dblclick();
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("");
  await expect(landmark).toHaveAttribute("data-selected", "true");
  expect(await landmark.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe(
    "none",
  );
  const inspector = map.getByRole("region", { name: "Map inspection" });
  const art = (await map.locator(".world-svg").boundingBox())!;
  expect((await inspector.boundingBox())!.y).toBeGreaterThanOrEqual(
    art.y + art.height,
  );
  expect(await inspector.evaluate((e) => getComputedStyle(e).userSelect)).toBe(
    "text",
  );
  for (const name of [
    "Inspect road North Pole — Pinewatch",
    "Inspect threat on Pinewatch — Frostbridge",
    "Track Hollywick morning run",
    "Inspect North Pole",
  ]) {
    const target = map.getByRole("button", { name, exact: true });
    if (await target.count()) {
      await target.focus();
      await page.keyboard.press("Enter");
      await expect(inspector).toBeVisible();
    }
  }
  await map.getByRole("button", { name: "Close map inspection" }).click();
  await expect(inspector).toHaveCount(0);
  await page.keyboard.press("Tab");
  await landmark.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() =>
      landmark
        .locator(".geometry-focus")
        .evaluate((e) => getComputedStyle(e).opacity),
    )
    .toBe("1");
  await page.keyboard.press("Enter");
  await page.screenshot({
    path: "artifacts/phase3-1/map-keyboard-selection.png",
    fullPage: true,
  });
});

test("touch atlas permits page scrolling and retains fitted world", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(
    (process.env.TEST_URL || "http://127.0.0.1:5173") + "/#control",
  );
  const svg = page.locator(".control-map-panel .world-svg");
  await svg.scrollIntoViewIfNeeded();
  expect(await svg.evaluate((e) => getComputedStyle(e).touchAction)).toBe(
    "pan-y pinch-zoom",
  );
  await page
    .getByRole("button", { name: "Inspect Gingerbread Grove", exact: true })
    .tap();
  await expect(
    page.getByRole("region", { name: "Map inspection" }),
  ).toContainText("Gingerbread Grove");
  expect(await svg.getAttribute("viewBox")).toBe("0 0 1000 700");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await svg.scrollIntoViewIfNeeded();
  const touchBox = (await svg.boundingBox())!;
  const initialScroll = await page.evaluate(() => window.scrollY);
  const cdp = await context.newCDPSession(page);
  const x = touchBox.x + touchBox.width * 0.8,
    y = touchBox.y + touchBox.height * 0.85;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y }],
  });
  for (let step = 1; step <= 6; step++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: y - step * 25 }],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(initialScroll);
  expect(await svg.getAttribute("viewBox")).toBe("0 0 1000 700");
  await context.close();
});

test("wheel scroll leaves camera unchanged; overview never pans; every shared view starts fitted", async ({
  page,
}) => {
  await page.goto("/");
  const svg = page.locator(".compact-map .world-svg");
  await svg.scrollIntoViewIfNeeded();
  const before = await svg.getAttribute("viewBox");
  const r = (await svg.boundingBox())!;
  await page.mouse.move(r.x + r.width * 0.9, r.y + r.height * 0.5);
  await page.mouse.wheel(0, 220);
  expect(await svg.getAttribute("viewBox")).toBe(before);
  await page
    .locator(".compact-map")
    .getByRole("button", { name: "Zoom in", exact: true })
    .click();
  const zoomed = await svg.getAttribute("viewBox");
  await svg.scrollIntoViewIfNeeded();
  const z = (await svg.boundingBox())!;
  await page.mouse.move(z.x + z.width * 0.95, z.y + z.height * 0.9);
  await page.mouse.down();
  await page.mouse.move(0, 0, { steps: 8 });
  await page.mouse.up();
  expect(await svg.getAttribute("viewBox")).toBe(zoomed);
  for (const view of ["control", "history", "headquarters"]) {
    await page.goto("/#" + view);
    await expect(page.locator(".world-svg").first()).toHaveAttribute(
      "viewBox",
      "0 0 1000 700",
    );
  }
  await page.goto("/#control");
  await page
    .getByRole("button", { name: "Inspect 3 crews at North Pole", exact: true })
    .click();
  await page
    .getByRole("region", { name: "Map inspection" })
    .getByRole("button", { name: "Comet Crew", exact: true })
    .click();
  const target = page.getByRole("button", {
    name: "Inspect 3 crews at North Pole",
    exact: true,
  });
  await expect(target).toHaveAttribute("data-selected", "true");
  await expect
    .poll(() =>
      target
        .locator(".geometry-focus")
        .evaluate((e) => getComputedStyle(e).opacity),
    )
    .toBe("1");
  await page.getByRole("button", { name: "Close map inspection" }).click();
  await expect(target).toHaveAttribute("data-selected", "false");
});
