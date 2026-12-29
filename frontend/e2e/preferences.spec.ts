import { test, expect } from "@playwright/test";

test("appearance uses the shared language menu, keyboard controls and persisted state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?start=2018-08-01&end=2018-08-31&state=SP");
  await expect(page.locator(".kpis")).toBeVisible();
  await page.waitForLoadState("networkidle");
  let requests = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/")) requests++;
  });
  const trigger = page.getByRole("button", { name: "Appearance", exact: true });
  const language = page.getByRole("button", { name: "Language", exact: true });
  const geometry = async (locator: typeof trigger) =>
    locator.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        width: s.width,
        height: s.height,
        padding: s.padding,
        borderRadius: s.borderRadius,
        background: s.backgroundColor,
      };
    });
  expect(await geometry(trigger)).toEqual(await geometry(language));
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitemradio", { name: "System appearance", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await trigger.click();
  await expect(
    page.getByRole("menuitemradio", { name: "Light appearance", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Collapse sidebar", exact: true })
    .click();
  await trigger.click();
  const menu = page.getByRole("menu", { name: "Appearance", exact: true });
  const bounds = await menu.boundingBox();
  expect(bounds!.x).toBeGreaterThan(68);
  await page.keyboard.press("End");
  await expect(
    page.getByRole("menuitemradio", { name: "Dark appearance", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect(requests).toBe(0);
  await expect(page).toHaveURL(/state=SP/);
  await page.reload();
  await expect(trigger).toContainText("Dark appearance");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await trigger.click();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("menu")).toHaveCount(0);
});

test("Chinese mobile appearance menu stays within navigation and dismisses independently", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.addInitScript(() => localStorage.setItem("mqi-locale", "zh-TW"));
  await page.goto("/?state=SP");
  await page.getByRole("button", { name: "開啟導覽", exact: true }).click();
  const drawer = page.getByRole("dialog");
  const trigger = drawer.getByRole("button", { name: "外觀", exact: true });
  await trigger.click();
  const menu = drawer.getByRole("menu", { name: "外觀", exact: true });
  const bounds = await menu.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(drawer).toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await drawer
    .getByRole("menuitemradio", { name: "淺色外觀", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-TW");
  await expect(page).toHaveURL(/state=SP/);
  await trigger.click();
  await drawer.locator(".brand-text").click();
  await expect(menu).toHaveCount(0);
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});
