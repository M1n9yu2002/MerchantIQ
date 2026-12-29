import { test, expect } from "@playwright/test";
const ready = async (page: import("@playwright/test").Page) => {
  await page.waitForLoadState("networkidle");
  await expect(page.locator('.data-state[role="status"]')).toHaveCount(0);
};

test("Chinese rule details and cohort count/month labels are localised", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("mqi-locale", "zh-TW"));
  await page.goto("/?view=risk&start=2018-08-01&end=2018-08-31");
  await ready(page);
  await page.getByText("規則定義", { exact: true }).click();
  await expect(page.locator(".rule-grid")).toContainText("低於 3.5／5 分");
  await expect(page.locator(".rule-grid")).not.toContainText("Below");
  await page.getByText("查看規則明細", { exact: true }).first().click();
  const rules = page.locator(".risk-evidence details[open] tbody").first();
  await expect(rules).not.toContainText(
    /Late delivery|Cancellation|Low reviews|GMV decline/,
  );
  await page.goto("/?view=cohorts");
  await ready(page);
  await expect(
    page.getByRole("columnheader", { name: "顧客數", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("columnheader", { name: "第 1 月", exact: true }),
  ).toBeVisible();
  await expect(page.locator("footer")).not.toContainText(/Uber|affiliation/);
});

test("weekly context distinguishes selected boundaries and limited source coverage", async ({
  page,
  request,
}) => {
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  await ready(page);
  await page
    .getByLabel("Temporal granularity", { exact: true })
    .selectOption("week");
  await ready(page);
  await expect(
    page.getByText("Purchase week (Monday–Sunday) · BRL · eligible orders", {
      exact: true,
    }),
  ).toBeVisible();
  await page.locator(".data-details summary").first().click();
  const table = page.getByRole("table", {
    name: "Trend data table",
    exact: true,
  });
  await expect(table).toContainText("Partial selected week");
  await expect(table).toContainText("Full selected week");
  await expect(table).not.toContainText("Limited source coverage");
  const points = await page
    .locator("[data-point]")
    .evaluateAll((es) => es.map((e) => Number(e.getAttribute("data-value"))));
  const original = await (
    await request.get(
      "/api/timeseries?start=2018-08-01&end=2018-08-31&grain=week",
    )
  ).json();
  expect(points).toEqual(original.rows.map((r: { gmv: number }) => r.gmv));
  await page.goto("/?start=2018-10-15&end=2018-12-31");
  await ready(page);
  await page
    .getByLabel("Temporal granularity", { exact: true })
    .selectOption("week");
  await ready(page);
  await expect(page.locator(".single-observation")).toContainText(
    "Partial source week",
  );
  await expect(page.locator(".single-observation")).toContainText(
    "Limited source coverage",
  );
});
