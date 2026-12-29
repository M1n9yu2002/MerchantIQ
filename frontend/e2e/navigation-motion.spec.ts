import { test, expect } from "@playwright/test";
const ready = async (page: import("@playwright/test").Page) => {
  await page.waitForLoadState("networkidle");
  await expect(page.locator('.data-state[role="status"]')).toHaveCount(0);
};

test("shared highlight stays unique while routing immediately across workspace and resources", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  await ready(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sidebar = page.getByRole("complementary");
  for (const [label, view] of [
    ["Merchants", "merchants"],
    ["Customers", "cohorts"],
    ["Methodology", "methodology"],
    ["Overview", "overview"],
  ]) {
    const result = await sidebar
      .getByRole("button", { name: label, exact: true })
      .evaluate((el) => {
        el.click();
        return location.search;
      });
    expect(result).toContain("view=" + view);
    await expect(sidebar.locator('button[aria-current="page"]')).toHaveCount(1);
    await expect(sidebar.locator("[data-active-indicator]")).toHaveCount(1);
    await expect(
      sidebar.locator('button[aria-current="page"]'),
    ).toHaveAttribute("aria-label", label);
  }
  await ready(page);
  await page.waitForTimeout(550);
  const target = await sidebar
    .locator('button[aria-current="page"]')
    .boundingBox();
  const active = await sidebar.locator("[data-active-indicator]").boundingBox();
  expect(active!.x).toBeCloseTo(target!.x, 1);
  expect(active!.y).toBeCloseTo(target!.y, 1);
  expect(active!.width).toBeCloseTo(target!.width, 1);
  expect(active!.height).toBeCloseTo(target!.height, 1);
  expect(errors).toEqual([]);
});

test("sidebar and workspace share one width animation without scaling analytical content or refetching", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?start=2018-08-01&end=2018-08-31");
  await ready(page);
  let api = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/")) api++;
  });
  const frames = await page.evaluate(async () => {
    const sidebar = document.querySelector(".sidebar")!,
      workspace = document.querySelector(".workspace")!;
    (document.querySelector(".collapse-control") as HTMLButtonElement).click();
    const rows = [];
    for (let i = 0; i < 28; i++) {
      await new Promise(requestAnimationFrame);
      const s = sidebar.getBoundingClientRect();
      rows.push({
        width: s.width,
        workspaceX: workspace.getBoundingClientRect().x,
        overflow: document.documentElement.scrollWidth > innerWidth,
        chartTransform: getComputedStyle(
          document.querySelector(".trend-chart svg")!,
        ).transform,
      });
    }
    return rows;
  });
  expect(frames.some((f) => f.width > 68.1 && f.width < 239.9)).toBe(true);
  expect(
    frames.every(
      (f) =>
        Math.abs(f.workspaceX - f.width - 32) < 1 &&
        !f.overflow &&
        f.chartTransform === "none",
    ),
  ).toBe(true);
  await expect(page.getByRole("complementary")).toHaveCSS("width", "68px");
  // Native pointer clicks exercise an interrupted transition, not Playwright's stability wait.
  const control = page.locator(".collapse-control");
  for (let i = 0; i < 6; i++) {
    const box = await control.boundingBox();
    await page.mouse.click(box!.x + 18, box!.y + 18);
    await page.waitForTimeout(25);
  }
  await expect(page.getByRole("complementary")).toHaveCSS("width", "68px");
  await expect(page.locator(".sidebar [data-exiting]")).toHaveCount(0);
  expect(api).toBe(0);
  await page.reload();
  await expect(page.getByRole("complementary")).toHaveCSS("width", "68px");
});

test("animated preference exits become inert and reopening cancels the exit safely", async ({
  page,
}) => {
  await page.goto("/");
  await ready(page);
  const language = page.getByRole("button", { name: "Language", exact: true });
  await language.click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(language).toBeFocused();
  await expect(page.locator(".preference-menu[inert]")).toHaveCount(1);
  await language.evaluate((el) => el.click());
  await expect(
    page.getByRole("menu", { name: "Choose language", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("menuitemradio", { name: "繁體中文", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  const appearance = page.getByRole("button", { name: "外觀", exact: true });
  await appearance.click();
  await page
    .getByRole("menuitemradio", { name: "深色外觀", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(appearance).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("mobile dialog retains modality through exit and survives rapid reopen and resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await ready(page);
  const trigger = page.getByRole("button", {
    name: "Open navigation",
    exact: true,
  });
  await trigger.click();
  const drawer = page.getByRole("dialog", {
    name: "Navigation menu",
    exact: true,
  });
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await expect(drawer).toHaveCount(1);
  await trigger.evaluate((el) => el.click());
  await expect(drawer).toBeVisible();
  await page.waitForTimeout(400);
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("Escape");
    await trigger.evaluate((el) => el.click());
    await page.waitForTimeout(20);
  }
  await expect(drawer).toHaveCount(1);
  await page.keyboard.press("Tab");
  expect(
    await drawer.evaluate((el) => el.contains(document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await trigger.click();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(drawer).toHaveCount(0);
  await expect(page.getByRole("complementary")).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("reduced motion keeps navigation, menus and drawer immediate", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await ready(page);
  await page
    .getByRole("button", { name: "Collapse sidebar", exact: true })
    .click();
  await expect(page.getByRole("complementary")).toHaveCSS("width", "68px");
  await expect(page.locator(".sidebar [data-exiting]")).toHaveCount(0);
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".preference-menu")).toHaveCount(0);
  await page.setViewportSize({ width: 768, height: 1024 });
  const trigger = page.getByRole("button", {
    name: "Open navigation",
    exact: true,
  });
  await trigger.click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toHaveCSS("animation-name", "none");
  expect(await drawer.evaluate((el) => getComputedStyle(el).transform)).toBe(
    "none",
  );
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
