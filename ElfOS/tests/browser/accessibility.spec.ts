import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";
test("accessible names, roles, and contrast across the main screens", async ({
  page,
}) => {
  const findings = [];
  for (const view of ["overview", "control", "intelligence", "history"]) {
    await page.goto("/#" + view);
    await expect(page.locator("main")).toHaveClass("main-content view-" + view);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      {
        overview: "A little wonder.",
        control: "Sleigh Control.",
        intelligence: "Follow your North Star.",
        history: "Every decision leaves a trail.",
      }[view]!,
    );
    await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
    await page.evaluate(() => document.fonts.ready);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    findings.push({
      view,
      violations: result.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    });
  }
  await page.goto("/#control");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Sleigh Control.",
  );
  await expect(page.locator("main > div")).toHaveCSS("opacity", "1");
  for (const modal of ["routes", "crisis", "commands"]) {
    await page
      .getByRole("button", {
        name:
          modal === "routes"
            ? "Compare recovery routes"
            : modal === "crisis"
              ? "Simulate an incident"
              : "Open command palette",
        exact: true,
      })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    findings.push({
      view: modal,
      violations: result.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    });
    await page.getByRole("button", { name: "Close dialog" }).click();
  }
  await writeFile(
    "artifacts/accessibility.json",
    JSON.stringify(findings, null, 2),
  );
  expect(
    findings.flatMap((f) => f.violations.map((v) => f.view + ": " + v.id)),
  ).toEqual([]);
});
