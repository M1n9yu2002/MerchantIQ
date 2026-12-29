import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { enGB, zhTW } from "../src/messages";
const ready = async (p: Page) => {
  await p.waitForLoadState("networkidle");
  await expect(p.locator('.data-state[role="status"]')).toHaveCount(0);
};
const language = async (p: Page, name = "繁體中文") => {
  const b = p.getByRole("button", { name: /^(Language|語言)$/ }).last();
  await b.click();
  await p.getByRole("menuitemradio", { name, exact: true }).click();
};

test("translation catalog is complete and placeholders match", () => {
  expect(Object.keys(enGB).sort()).toEqual(Object.keys(zhTW).sort());
  for (const key of Object.keys(enGB) as (keyof typeof enGB)[]) {
    expect(zhTW[key].length, key).toBeGreaterThan(0);
    expect(
      [...zhTW[key].matchAll(/\{(v\d+)\}/g)].map((m) => m[1]).sort(),
      key,
    ).toEqual([...enGB[key].matchAll(/\{(v\d+)\}/g)].map((m) => m[1]).sort());
  }
});

test("language is immediate, persistent and does not refetch or reset table state", async ({
  page,
}) => {
  await page.goto("/?view=merchants&start=2018-08-01&end=2018-08-31&state=SP");
  await ready(page);
  await page.getByLabel("Search merchants", { exact: true }).fill("sao paulo");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await ready(page);
  await page.getByLabel("Rows per page", { exact: true }).selectOption("25");
  await page.getByLabel("Sort by", { exact: true }).selectOption("growth");
  await ready(page);
  let requests = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/")) requests++;
  });
  await language(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  await expect(page).toHaveTitle(/MerchantIQ/);
  await expect(
    page.getByRole("heading", { name: "商家表現", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("搜尋商家", { exact: true })).toHaveValue(
    "sao paulo",
  );
  await expect(page.getByLabel("每頁筆數", { exact: true })).toHaveValue("25");
  await expect(page.getByLabel("排序依據", { exact: true })).toHaveValue(
    "growth",
  );
  await expect(page).toHaveURL(/state=SP/);
  await page.waitForTimeout(100);
  expect(requests).toBe(0);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  await ready(page);
  await page.getByRole("button", { name: "外觀", exact: true }).click();
  await page
    .getByRole("menuitemradio", { name: "深色外觀", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await language(page, "English");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("language switches safely inside an open order drawer", async ({
  page,
}) => {
  await page.goto("/?view=merchants");
  await ready(page);
  await page.locator(".merchant-link").first().click();
  await ready(page);
  await page.locator(".order-link").first().click();
  const drawer = page.getByRole("dialog", { name: "Order detail" });
  await expect(drawer).toBeVisible();
  await ready(page);
  const id = await drawer.locator(".copy-id code").textContent();
  await language(page);
  const translated = page.getByRole("dialog", { name: "訂單詳情" });
  await expect(translated).toBeVisible();
  await expect(translated.locator(".copy-id code")).toHaveText(id!);
  await expect(
    translated.getByRole("heading", { name: "訂單商品明細" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(translated).toHaveCount(0);
  await expect(page.locator(".order-link").first()).toBeFocused();
});

test("adaptive aggregation, single observation and insights match real API values", async ({
  page,
  request,
}) => {
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  await ready(page);
  await expect(
    page.getByRole("heading", { name: "Daily performance", exact: true }),
  ).toBeVisible();
  for (const grain of ["day", "week", "month"]) {
    await page
      .getByLabel("Temporal granularity", { exact: true })
      .selectOption(grain);
    await ready(page);
    const data = await (
      await request.get(
        `/api/timeseries?start=2018-08-01&end=2018-08-31&grain=${grain}`,
      )
    ).json();
    if (data.rows.length > 1) {
      const points = await page.locator("[data-point]").evaluateAll((es) =>
        es.map((e) => ({
          date: e.getAttribute("data-month"),
          value: Number(e.getAttribute("data-value")),
        })),
      );
      expect(points).toEqual(
        data.rows.map((r: any) => ({ date: r.period, value: r.gmv })),
      );
    } else
      await expect(
        page.getByText("A single observation is a summary, not a trend.", {
          exact: true,
        }),
      ).toBeVisible();
  }
  await page.goto("/?start=2018-08-01&end=2018-08-01");
  await ready(page);
  await expect(page.locator(".single-observation")).toBeVisible();
  await expect(page.locator("[data-point]")).toHaveCount(0);
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  await ready(page);
  await expect(
    page.getByRole("heading", { name: "Key insights", exact: true }),
  ).toBeVisible();
  const facts = await (
    await request.get("/api/insights?start=2018-08-01&end=2018-08-31")
  ).json();
  const rate = new Intl.NumberFormat("en-GB", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(facts.concentration.share);
  await expect(page.locator(".insights-list")).toContainText(rate);
  await page
    .getByRole("button", { name: "Remove filter:", exact: false })
    .first()
    .click();
  await ready(page);
  await expect(
    page.getByText("Full source history", { exact: true }).first(),
  ).toBeVisible();
});

for (const locale of ["en-GB", "zh-TW"] as const) {
  for (const width of [1440, 1280, 768, 390, 320]) {
    test(`${locale} contained layout at ${width}px`, async ({ page }) => {
      await page.addInitScript(
        (l) => localStorage.setItem("mqi-locale", l),
        locale,
      );
      await page.setViewportSize({
        width,
        height:
          width === 1440
            ? 1000
            : width === 1280
              ? 800
              : width === 768
                ? 1024
                : 844,
      });
      await page.goto("/");
      for (const theme of ["light", "dark"]) {
        await page.evaluate(
          (t) => localStorage.setItem("mip-appearance", JSON.stringify(t)),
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
          await ready(page);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            view,
          ).toBe(true);
          expect(
            await page
              .locator(".metric>strong")
              .evaluateAll((es) =>
                es
                  .filter(
                    (e) =>
                      e.getBoundingClientRect().right >
                      e.parentElement!.getBoundingClientRect().right + 1,
                  )
                  .map((e) => e.textContent),
              ),
            view,
          ).toEqual([]);
        }
      }
    });
  }
}
for (const locale of ["en-GB", "zh-TW"])
  for (const theme of ["light", "dark"]) {
    test(`accessibility ${locale} ${theme}`, async ({ page }) => {
      await page.addInitScript(
        ({ l, t }) => {
          localStorage.setItem("mqi-locale", l);
          localStorage.setItem("mip-appearance", JSON.stringify(t));
        },
        { l: locale, t: theme },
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
        await ready(page);
        const a = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(
          a.violations,
          view +
            JSON.stringify(
              a.violations.map((v) => ({
                id: v.id,
                targets: v.nodes.map((n) => n.target),
              })),
            ),
        ).toEqual([]);
      }
    });
  }

test("Chinese empty, error, recovery and reduced-motion drawer", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("mqi-locale", "zh-TW"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?start=2020-01-01&end=2020-01-31");
  await ready(page);
  await expect(
    page.getByText("沒有符合篩選條件的資料。", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "開啟導覽" }).click();
  const nav = page.getByRole("dialog", { name: "導覽選單" });
  await expect(nav).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Escape");
  await expect(nav).toHaveCount(0);
  await page.route("**/api/overview?**", (r) =>
    r.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.goto("/");
  await expect(page.getByRole("alert").first()).toContainText("無法載入資料。");
  await page.unroute("**/api/overview?**");
  await page.getByRole("button", { name: "重試", exact: true }).first().click();
  await ready(page);
  await expect(page.locator(".kpis")).toBeVisible();
});

test("collapsed language menu supports keyboard selection and persists without overflow", async ({
  page,
}) => {
  await page.goto("/");
  await ready(page);
  await page
    .getByRole("button", { name: "Collapse sidebar", exact: true })
    .click();
  await expect(page.getByRole("complementary")).toHaveCSS("width", "68px");
  const trigger = page.getByRole("button", { name: "Language", exact: true });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  await expect(
    page.getByRole("button", { name: "語言", exact: true }),
  ).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  await expect(page.getByRole("complementary")).toHaveCSS("width", "68px");
});

test("narrow Chinese daily axis is readable and stays within the plot", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.addInitScript(() => localStorage.setItem("mqi-locale", "zh-TW"));
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  await ready(page);
  const ticks = await page.locator("[data-axis-tick]").evaluateAll((nodes) =>
    nodes.map((n) => ({
      text: n.textContent,
      left: n.getBoundingClientRect().left,
      right: n.getBoundingClientRect().right,
    })),
  );
  expect(ticks.length).toBeGreaterThan(1);
  for (let i = 1; i < ticks.length; i++)
    expect(ticks[i].left).toBeGreaterThanOrEqual(ticks[i - 1].right);
  const bounds = await page.locator(".trend-chart svg").boundingBox();
  expect(ticks[0].left).toBeGreaterThanOrEqual(bounds!.x);
  expect(ticks[ticks.length - 1].right).toBeLessThanOrEqual(
    bounds!.x + bounds!.width,
  );
});
