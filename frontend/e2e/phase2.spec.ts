import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ timezoneId: "Asia/Taipei" });
const money = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "BRL" }).format(
    n,
  );
const ready = async (page: any) => {
  await expect(page.locator(".kpis").first()).toBeVisible();
  await expect(page.locator('.data-state[role="status"]')).toHaveCount(0);
};

test("sidebar state, keyboard navigation, appearance and system preference persist", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await ready(page);
  const sidebar = page.getByRole("complementary", {
    name: "Workspace sidebar",
  });
  await expect(sidebar).toHaveCSS("width", "240px");
  await page
    .getByRole("button", { name: "Collapse sidebar", exact: true })
    .click();
  await expect(sidebar).toHaveCSS("width", "68px");
  await page.reload();
  await expect(sidebar).toHaveCSS("width", "68px");
  const merchants = page.getByRole("button", {
    name: "Merchants",
    exact: true,
  });
  await merchants.focus();
  await expect(
    page.locator(".nav-tooltip").filter({ hasText: "Merchants" }),
  ).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("button", { name: "Customers", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  await page
    .getByRole("menuitemradio", { name: "Dark appearance", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Appearance", exact: true }),
  ).toContainText("Dark appearance");
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  await page
    .getByRole("menuitemradio", { name: "System appearance", exact: true })
    .click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByRole("button", { name: "Expand sidebar", exact: true })
    .click();
  await expect(sidebar).toHaveCSS("width", "240px");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(sidebar).toHaveCSS("transition-duration", "0s");
});

test("mobile drawer navigation traps focus, preserves scope and restores focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?state=SP");
  await ready(page);
  const trigger = page.getByRole("button", {
    name: "Open navigation",
    exact: true,
  });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(drawer).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(() =>
      document.querySelector("dialog")?.contains(document.activeElement),
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await drawer.getByRole("button", { name: "Merchants", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Merchant performance", exact: true }),
  ).toBeVisible();
  await expect(drawer).toHaveCount(0);
  await expect(page).toHaveURL(/state=SP/);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await expect(page.getByLabel("Merchant state", { exact: true })).toHaveValue(
    "SP",
  );
  await page.getByLabel("Historical period preset").selectOption("august");
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page).toHaveURL(/start=2018-08-01/);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Executive overview", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Merchant state", { exact: true })).toHaveValue(
    "",
  );
});

test("monthly chart and data table match API; chart is keyboard operable", async ({
  page,
  request,
}) => {
  await page.goto("/?view=overview&start=2017-01-01&end=2018-08-31");
  await ready(page);
  const api = await (
    await request.get("/api/overview?start=2017-01-01&end=2018-08-31")
  ).json();
  const geometry = await page
    .locator(".trend-chart svg")
    .evaluate((el: SVGSVGElement) => ({
      height: el.viewBox.baseVal.height,
      width: el.viewBox.baseVal.width,
      renderedHeight: el.getBoundingClientRect().height,
      clippedPoints: [...el.querySelectorAll("circle")].filter(
        (p) =>
          p.cy.baseVal.value < 0 ||
          p.cy.baseVal.value > el.viewBox.baseVal.height,
      ).length,
    }));
  expect(geometry.height).toBe(296);
  expect(geometry.width).toBeGreaterThan(280);
  expect(geometry.renderedHeight).toBeGreaterThanOrEqual(295);
  expect(geometry.clippedPoints).toBe(0);

  await expect(
    page
      .locator(".metric")
      .filter({ has: page.getByRole("heading", { name: "GMV", exact: true }) })
      .locator("strong"),
  ).toHaveText(money(api.summary.gmv));
  let points = await page.locator("[data-point]").evaluateAll((els) =>
    els.map((el) => ({
      month: el.getAttribute("data-month"),
      value: Number(el.getAttribute("data-value")),
    })),
  );
  expect(points).toEqual(
    api.trends.map((r: any) => ({ month: r.month, value: r.gmv })),
  );
  await page.getByLabel("Chart metric", { exact: true }).selectOption("orders");
  points = await page.locator("[data-point]").evaluateAll((els) =>
    els.map((el) => ({
      month: el.getAttribute("data-month"),
      value: Number(el.getAttribute("data-value")),
    })),
  );
  expect(points).toEqual(
    api.trends.map((r: any) => ({ month: r.month, value: r.orders })),
  );
  await page.locator("[data-point]").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-point]").nth(1)).toBeFocused();
  await page.getByText("Monthly data table", { exact: true }).click();
  await expect(
    page.getByRole("table", { name: "Monthly performance data" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("table", { name: "Monthly performance data" })
      .locator("tbody tr"),
  ).toHaveCount(api.trends.length);
});

test("merchant search, page size, detail and order drawer preserve the real basket", async ({
  page,
  request,
}) => {
  await page.goto("/?view=merchants&start=2018-08-01&end=2018-08-31");
  await page.getByLabel("Search merchants", { exact: true }).fill("sao paulo");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByText(/matching merchants/)).toBeVisible();
  await page.getByLabel("Rows per page", { exact: true }).selectOption("25");
  const api = await (
    await request.get(
      "/api/merchants?start=2018-08-01&end=2018-08-31&q=sao%20paulo&limit=25",
    )
  ).json();
  await expect(page.locator(".merchant-link")).toHaveCount(
    Math.min(25, api.total),
  );
  const merchant = page.locator(".merchant-link").first();
  await merchant.click();
  await expect(
    page.getByRole("heading", { name: "Order drill-down", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Active merchants", exact: true }),
  ).toHaveCount(0);
  const origin = page.locator(".order-link").first();
  await origin.click();
  const drawer = page.getByRole("dialog", { name: "Order detail" });
  await expect(drawer).toBeVisible();
  await expect(
    drawer.getByRole("heading", { name: "Order item breakdown" }),
  ).toBeVisible();
  const id = (await drawer.locator(".copy-id code").textContent())!;
  const basket = await (await request.get("/api/orders/" + id)).json();
  await expect(
    drawer
      .locator(".metric")
      .filter({
        has: page.getByRole("heading", { name: "Merchandise", exact: true }),
      })
      .locator("strong"),
  ).toHaveText(money(basket.order.item_value));
  await expect(
    drawer
      .getByRole("table", { name: "Full order item breakdown" })
      .locator("tbody tr"),
  ).toHaveCount(basket.items.length);
  const sourceDate = (value: string) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(value.slice(0, 10) + "T00:00:00Z"));
  if (basket.order.estimated_at)
    await expect(
      drawer
        .locator(".metric-list>div")
        .filter({ has: page.getByText("Estimated delivery", { exact: true }) })
        .locator("dd"),
    ).toHaveText(sourceDate(basket.order.estimated_at));
  if (basket.order.delivered_at)
    await expect(
      drawer
        .locator(".metric-list>div")
        .filter({ has: page.getByText("Delivered", { exact: true }) })
        .locator("dd"),
    ).toHaveText(sourceDate(basket.order.delivered_at));
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(origin).toBeFocused();
});

test("risk aggregation, evidence, cohort interaction and global quality scope", async ({
  page,
  request,
}) => {
  await page.goto("/?view=risk&start=2018-08-01&end=2018-08-31&state=SP");
  await ready(page);
  const api = await (
    await request.get(
      "/api/merchants?start=2018-08-01&end=2018-08-31&state=SP&sort=risk&signal=triggered",
    )
  ).json();
  await expect(
    page
      .locator(".metric")
      .filter({
        has: page.getByRole("heading", {
          name: "Merchants assessed",
          exact: true,
        }),
      })
      .locator("strong"),
  ).toHaveText(new Intl.NumberFormat("en-GB").format(api.monitoring.assessed));
  await page.getByText("View rule details", { exact: true }).first().click();
  await expect(
    page.getByRole("table", { name: "Merchant rule evidence" }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Customers", exact: true }).click();
  await ready(page);
  const cell = page.locator("[data-cell]").first();
  await cell.focus();
  await page.keyboard.press("ArrowRight");
  expect(await page.locator("[data-cell]:focus").count()).toBe(1);
  await expect(page.locator(".chart-inspector")).toContainText("customers");
  await page.getByRole("button", { name: "Data quality", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Source manifest", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".filter-wrap")).toHaveCount(0);
  await expect(page.getByText(/DivisionByZero entries/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Data lineage & ERD ↗" }),
  ).toHaveAttribute("href", "/api/reference/architecture");
});

test("pending filters never show stale metrics and API errors support retry", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await ready(page);
  let release: () => void = () => {};
  let held = true;
  await page.route("**/api/overview?**", async (route) => {
    if (!route.request().url().includes("state=SP")) return route.continue();
    if (held)
      await new Promise<void>((r) => {
        release = r;
      });
    await route.continue();
  });
  await page.getByLabel("Merchant state", { exact: true }).selectOption("SP");
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page.locator('.data-state[role="status"]')).toBeVisible();
  await expect(page.locator(".kpis")).toHaveCount(0);
  held = false;
  release();
  await ready(page);
  await page.unroute("**/api/overview?**");
  await page.route("**/api/overview?**", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page
    .getByLabel("Order status", { exact: true })
    .selectOption("delivered");
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Couldn’t load the data");
  await page.unroute("**/api/overview?**");
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await ready(page);
});

for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 1280, height: 800 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
]) {
  test(`all workspaces contain overflow at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const view of [
      "overview",
      "merchants",
      "cohorts",
      "fulfilment",
      "risk",
      "quality",
    ]) {
      await page.goto("/?view=" + view);
      await page.waitForLoadState("networkidle");
      await expect(page.locator('.data-state[role="status"]')).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      const clipped = await page
        .locator(".metric>strong")
        .evaluateAll((els) =>
          els
            .filter(
              (el) =>
                el.getBoundingClientRect().right >
                el.parentElement!.getBoundingClientRect().right + 1,
            )
            .map((el) => el.textContent),
        );
      expect(clipped).toEqual([]);
    }
  });
}
for (const theme of ["light", "dark"] as const) {
  test(`WCAG AA automated scan in ${theme} appearance`, async ({ page }) => {
    await page.addInitScript(
      (theme) => localStorage.setItem("mip-appearance", JSON.stringify(theme)),
      theme,
    );
    for (const view of [
      "overview",
      "merchants",
      "cohorts",
      "fulfilment",
      "risk",
      "quality",
    ]) {
      await page.goto("/?view=" + view);
      await page.waitForLoadState("networkidle");
      await expect(page.locator('.data-state[role="status"]')).toHaveCount(0);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        result.violations,
        `${view}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
      ).toEqual([]);
    }
  });
}

test("mobile chart inspection, full-screen order drawer and drawer accessibility", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await ready(page);
  await page
    .getByLabel("Inspect chart month", { exact: true })
    .selectOption("1");
  await expect(page.locator(".chart-inspector")).toContainText("Oct 16");
  const menu = page.getByRole("button", {
    name: "Open navigation",
    exact: true,
  });
  await menu.click();
  let result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page
    .getByRole("dialog", { name: "Navigation menu" })
    .getByRole("button", { name: "Merchants", exact: true })
    .click();
  await page.locator(".merchant-link").first().click();
  await page.locator(".order-link").first().click();
  const drawer = page.getByRole("dialog", { name: "Order detail" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveCSS("width", "390px");
  await expect(
    drawer.getByRole("heading", { name: "Order item breakdown" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.locator(".order-link").first()).toBeFocused();
});

test("small non-zero retention remains distinct from an observed zero", async ({
  page,
  request,
}) => {
  await page.goto("/?view=cohorts");
  await ready(page);
  const payload = await (await request.get("/api/cohorts")).json();
  const sizes = new Map(
    payload.rows
      .filter((r: any) => r.month_number === 0)
      .map((r: any) => [r.cohort, r.customers]),
  );
  const example = payload.rows.find(
    (r: any) =>
      r.month_number > 0 &&
      r.customers > 0 &&
      r.customers / Number(sizes.get(r.cohort)) < 0.0005,
  );
  expect(example).toBeTruthy();
  const cohorts = [...new Set(payload.rows.map((r: any) => r.cohort))];
  const row = cohorts.indexOf(example.cohort);
  const cell = page.locator(`[data-cell="${row}:${example.month_number}"]`);
  const rate = example.customers / Number(sizes.get(example.cohort));
  const expected =
    rate < 0.0001
      ? "<0.01%"
      : new Intl.NumberFormat("en-GB", {
          style: "percent",
          maximumFractionDigits: 2,
        }).format(rate);
  await expect(cell).toHaveText(expected);
  await expect(cell).not.toHaveText("0%");
  await expect(cell).toHaveAttribute("data-count", String(example.customers));
});
