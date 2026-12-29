import { test, expect } from "@playwright/test";

test("real overview, filters, URL state, and empty results", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const expected = await (await request.get("/api/overview")).json();
  await expect(
    page.getByRole("heading", { name: "Executive overview" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "BRL",
      }).format(expected.summary.gmv),
      { exact: true },
    ),
  ).toBeVisible();
  await page.getByLabel("Merchant state", { exact: true }).selectOption("SP");
  await page.getByLabel("Purchase / cohort start").fill("2018-08-01");
  await page.getByLabel("End (inclusive)").fill("2018-08-31");
  await page.getByRole("button", { name: "Apply filters" }).click();
  const scoped = await (
    await request.get("/api/overview?state=SP&start=2018-08-01&end=2018-08-31")
  ).json();
  await expect(
    page
      .getByText(
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "BRL",
        }).format(scoped.summary.gmv),
        { exact: true },
      )
      .first(),
  ).toBeVisible();
  await expect(page).toHaveURL(/state=SP/);
  await page.reload();
  await expect(page.getByLabel("Merchant state", { exact: true })).toHaveValue(
    "SP",
  );
  await page.getByLabel("End (inclusive)").fill("2020-01-31");
  await page.getByLabel("Purchase / cohort start").fill("2020-01-01");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText("No records match these filters.")).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByLabel("Merchant state", { exact: true })).toHaveValue(
    "",
  );
  expect(errors).toEqual([]);
});

test("merchant ranking, detail, order basket and back navigation", async ({
  page,
}) => {
  await page.goto("/?view=merchants");
  await expect(
    page.getByRole("heading", { name: "Merchant performance" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText(/51–100 of/)).toBeVisible();
  await page.locator("tbody button").first().click();
  await expect(page).toHaveURL(/view=merchant&/);
  await expect(
    page.getByRole("heading", { name: "Order drill-down" }),
  ).toBeVisible();
  await page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Order drill-down" }) })
    .locator("tbody button")
    .first()
    .click();
  await expect(
    page.getByRole("dialog", { name: "Order detail" }),
  ).toBeVisible();
  await expect(
    page.getByText(/Full order basket across all merchants/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/view=merchants/);
});

test("cohorts, fulfilment, explainable risk and quality evidence", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Customers", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Monthly customer retention" }),
  ).toBeVisible();
  await expect(page.locator(".cohort tbody tr")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Fulfilment", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Review distribution" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Risk signals", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Merchant risk signals" }),
  ).toBeVisible();
  await expect(page.locator(".signals").first()).toBeVisible();
  await page.getByText("Rule definitions", { exact: true }).click();
  await expect(
    page.getByText(/Small samples may trigger no rules/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Data quality", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Source manifest" }),
  ).toBeVisible();
  await expect(
    page.getByText("olist_orders_dataset.csv", { exact: true }),
  ).toBeVisible();
  await page
    .getByText("Hash & missing values", { exact: true })
    .first()
    .click();
  await expect(page.getByText(/SHA-256:/).first()).toBeVisible();
  await page.screenshot({
    path: "../data/quality-desktop.png",
    fullPage: true,
  });
});

test("responsive layout and service error state", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Executive overview" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "../data/overview-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.route("**/api/overview?**", (route) =>
    route.fulfill({ status: 503, body: "Service unavailable" }),
  );
  await page.getByRole("button", { name: "Apply filters" }).click();
  // Change URL parameters to trigger a fresh request.
  await page.getByLabel("Order status").selectOption("delivered");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByRole("alert")).toContainText("Unable to load data");
});
