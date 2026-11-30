import { test, expect } from "@playwright/test";
const views = [
  ["overview", "North Pole Overview"],
  ["control", "Sleigh Control"],
  ["headquarters", "Elf Headquarters"],
  ["intelligence", "North Star"],
  ["history", "Operations Log"],
] as const;
test("every directed workspace transition starts at the top from middle and bottom", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const [from, label] of views)
    for (const [to, target] of views)
      if (from !== to)
        for (const fraction of [0.5, 1]) {
          await page
            .getByRole("navigation", { name: "Main navigation" })
            .getByRole("button", {
              name: new RegExp("^" + label + "(?: [0-9]+)?$"),
            })
            .click();
          await expect(page.locator("main")).toHaveClass(
            "main-content view-" + from,
          );
          await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
          await page.evaluate(
            (f) =>
              document.scrollingElement!.scrollTo(
                0,
                (document.scrollingElement!.scrollHeight - innerHeight) * f,
              ),
            fraction,
          );
          await page
            .getByRole("navigation", { name: "Main navigation" })
            .getByRole("button", {
              name: new RegExp("^" + target + "(?: [0-9]+)?$"),
            })
            .click();
          await expect(page.locator("main")).toHaveClass(
            "main-content view-" + to,
          );
          await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
          await expect
            .poll(
              () => page.evaluate(() => document.scrollingElement!.scrollTop),
              from + " → " + to + " at " + fraction,
            )
            .toBe(0);
        }
});
test("local map, profile, filter and dialog updates preserve document scroll", async ({
  page,
}) => {
  await page.goto("/#headquarters");
  const profile = page
    .locator(".crew-member-list")
    .getByRole("button", { name: /Bramble/ });
  await profile.scrollIntoViewIfNeeded();
  let y = await page.evaluate(() => scrollY);
  await profile.click();
  expect(await page.evaluate(() => scrollY)).toBe(y);
  const marker = page.getByRole("button", {
    name: "Inspect 3 crews at North Pole",
    exact: true,
  });
  await marker.scrollIntoViewIfNeeded();
  y = await page.evaluate(() => scrollY);
  await marker.click();
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await page.goto("/#control");
  const search = page.getByRole("textbox", { name: "Search missions" });
  await search.scrollIntoViewIfNeeded();
  y = await page.evaluate(() => scrollY);
  await search.fill("Harbor");
  expect(await page.evaluate(() => scrollY)).toBe(y);
  const create = page.getByRole("button", {
    name: "+ Create mission",
    exact: true,
  });
  await create.scrollIntoViewIfNeeded();
  y = await page.evaluate(() => scrollY);
  await create.click();
  await page.getByRole("button", { name: "Close dialog" }).click();
  expect(await page.evaluate(() => scrollY)).toBe(y);
});
test("counted crew inspection stays synchronized with assignment and departure", async ({
  page,
}) => {
  await page.goto("/#control");
  const group = page.getByRole("button", {
    name: "Inspect 3 crews at North Pole",
    exact: true,
  });
  await group.click();
  const inspector = page.getByRole("region", { name: "Map inspection" });
  await expect(inspector).toContainText("3 crews stationed");
  await inspector
    .getByRole("button", { name: "Comet Crew", exact: true })
    .click();
  await expect(inspector).toContainText("Available");
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await expect(inspector).toContainText("Assigned");
  await page
    .getByRole("button", { name: "Compare recovery routes", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Approve recovery plan", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Dispatch mission", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Inspect 2 crews at North Pole",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Inspect 2 crews at North Pole", exact: true })
    .click();
  await expect(inspector).toContainText("2 crews stationed");
  await expect(
    inspector.getByRole("button", { name: "Comet Crew", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Track The Bellhaven run", exact: true }),
  ).toHaveClass(/status-delivering/);
});
test("planner explains stock, same checkpoint and impossible deadline constraints", async ({
  page,
}) => {
  await page.goto("/#control");
  await page
    .getByRole("button", { name: "+ Create mission", exact: true })
    .click();
  let form = page.getByRole("dialog");
  await expect(form).toContainText("0 gifts available to allocate");
  await form
    .getByRole("button", {
      name: "Review Harbor of little wishes · 160 gifts",
      exact: true,
    })
    .click();
  await expect(page.locator(".mission-detail h2")).toHaveText(
    "Harbor of little wishes",
  );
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
  await page
    .getByRole("button", { name: "+ Create mission", exact: true })
    .click();
  form = page.getByRole("dialog");
  await form
    .getByLabel("Mission name", { exact: true })
    .fill("Validation trip");
  await form.getByLabel("Gift allocation", { exact: true }).fill("161");
  await expect(form).toContainText("exceeds the 160 gifts available");
  await form.getByLabel("Gift allocation", { exact: true }).fill("80");
  await form
    .getByRole("combobox", { name: "Destination", exact: true })
    .selectOption("hq");
  await expect(form).toContainText("Origin and destination must be different");
  await form
    .getByRole("combobox", { name: "Destination", exact: true })
    .selectOption("ginger");
  await form
    .getByRole("combobox", { name: "Deadline · North Pole time", exact: true })
    .selectOption("1095");
  await expect(form).toContainText("allow at least 19 minutes");
  await expect(
    form.getByRole("button", { name: "Create mission", exact: true }),
  ).toBeDisabled();
  await form
    .getByRole("combobox", { name: "Deadline · North Pole time", exact: true })
    .selectOption("1170");
  await expect(
    form.getByRole("button", { name: "Create mission", exact: true }),
  ).toBeEnabled();
});

test("hash history navigation resets the workspace without losing selected mission", async ({
  page,
}) => {
  await page.goto("/#control");
  await page.locator(".mission-tab").filter({ hasText: "SL-028" }).click();
  await page
    .getByRole("button", { name: "Elf Headquarters", exact: true })
    .click();
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.goBack();
  await expect(page.locator(".mission-detail h2")).toHaveText(
    "Harbor of little wishes",
  );
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Elf Headquarters",
  );
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});
