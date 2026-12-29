import { test, expect } from "@playwright/test";

test("group disclosures persist, reveal the current route and retain direct icon-only access", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  const sidebar = page.getByRole("complementary");
  const analytics = sidebar.getByRole("button", {
    name: "Analytics",
    exact: true,
  });
  await analytics.click();
  await expect(analytics).toHaveAttribute("aria-expanded", "false");
  await expect(
    sidebar.getByRole("button", { name: "Merchants", exact: true }),
  ).toHaveCount(0);
  await page.reload();
  await expect(analytics).toHaveAttribute("aria-expanded", "false");
  await page.goto("/?view=merchants&start=2018-08-01&end=2018-08-31");
  await expect(analytics).toHaveAttribute("aria-expanded", "true");
  await expect(
    sidebar.getByRole("button", { name: "Merchants", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await analytics.click();
  await expect(analytics).toContainText("Merchants");
  await expect(sidebar.locator("[data-active-group]")).toHaveAttribute(
    "data-group",
    "Analytics",
  );
  await page
    .getByRole("button", { name: "Collapse sidebar", exact: true })
    .click();
  await expect(sidebar).toHaveCSS("width", "68px");
  for (const name of [
    "Overview",
    "Merchants",
    "Customers",
    "Fulfilment",
    "Risk signals",
    "Data quality",
    "Methodology",
  ])
    await expect(
      sidebar.getByRole("button", { name, exact: true }),
    ).toBeVisible();
  await sidebar.getByRole("button", { name: "Customers", exact: true }).click();
  await page
    .getByRole("button", { name: "Expand sidebar", exact: true })
    .click();
  await expect(analytics).toHaveAttribute("aria-expanded", "true");
});

test("group keyboard disclosures and interrupted animations stay accessible on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  const drawer = page.getByRole("dialog", {
    name: "Navigation menu",
    exact: true,
  });
  const monitoring = drawer.getByRole("button", {
    name: "Monitoring",
    exact: true,
  });
  await monitoring.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(monitoring).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowRight");
  await expect(monitoring).toHaveAttribute("aria-expanded", "true");
  for (let i = 0; i < 8; i++) {
    await monitoring.evaluate((e) => e.click());
    await page.waitForTimeout(20);
  }
  await expect(monitoring).toHaveAttribute("aria-expanded", "true");
  await expect(drawer.locator(".nav-group-panel[inert]")).toHaveCount(0);
  await drawer
    .getByRole("button", { name: "Risk signals", exact: true })
    .click();
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(
    page.getByRole("heading", { name: "Merchant risk signals", exact: true }),
  ).toBeVisible();
});
