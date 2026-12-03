import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// All data used here is the built-in synthetic example. No real client data.

test.beforeEach(async ({ page }) => {
  await page.goto("/calculator");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("no horizontal page overflow", async ({ page }) => {
  const { sw, cw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  expect(sw).toBeLessThanOrEqual(cw);
});

test("default 600,000 cap: 4-room price is 1,598,595 ₪; a 500,000 cap reproduces Example A", async ({ page }) => {
  const cap = page.getByLabel("תקרת הנחה");
  await expect(cap).toHaveValue("600,000");
  const row = page.locator("#prices table tbody tr", { hasText: "4 חדרים" }).first();
  await expect(row).toContainText("1,598,595");
  await cap.fill("500000");
  await cap.blur();
  await expect(row).toContainText("1,698,595");
});

test("discount cap accepts any amount, and an empty cap asks for a value", async ({ page }) => {
  const cap = page.getByLabel("תקרת הנחה");
  await cap.fill("700000");
  await cap.blur();
  const row = page.locator("#prices table tbody tr", { hasText: "4 חדרים" }).first();
  await expect(row).toContainText("1,498,595");
  await cap.fill("");
  await cap.blur();
  await expect(page.getByText("יש להזין תקרת הנחה.").first()).toBeVisible();
});

test("number fields: replacing a value and typing digit by digit", async ({ page }) => {
  const cap = page.getByLabel("תקרת הנחה");
  await cap.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("750000");
  await expect(cap).toHaveValue("750,000");
  await cap.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Backspace");
  await expect(cap).toHaveValue("75,000");
  await page.keyboard.type("1");
  await expect(cap).toHaveValue("750,001");
});

test("apartment types start collapsed, expand for editing and collapse again", async ({ page }) => {
  const toggle = page.locator("#apartments").getByRole("button", { name: /^4 חדרים/ });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toContainText("1,598,595");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator(`#${await toggle.getAttribute("aria-controls")}`);
  await expect(panel.getByLabel("חניות")).toBeVisible();
  await panel.getByRole("button", { name: "סיום ומזעור" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
});

test("shared area defaults are entered once and update every type", async ({ page }) => {
  const area4 = page.getByLabel("שטח דירת 4 חדרים");
  await area4.fill("110");
  await area4.blur();
  const row = page.locator("#prices table tbody tr", { hasText: "4 חדרים" }).first();
  await expect(row).toContainText("110 מ״ר");
});

test("price chart shows the discount amount above each bar", async ({ page }) => {
  // 4 rooms: base 1,868,780.16 − price 1,598,594.88 = 270,185.28
  await expect(page.locator("#prices").getByText("270,185 ₪ הנחה")).toBeVisible();
});

test("missing values are shown as a dash, never as zero", async ({ page }) => {
  const row = page.locator("#prices table tbody tr", { hasText: "4 חדרים" }).first();
  await expect(row).toContainText("—");
});

test("no serious or critical axe violations", async ({ page }) => {
  // @axe-core/playwright types target a slightly older Page interface; runtime API is compatible.
  const results = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test("lead form shows the simulated (not sent) message", async ({ page }) => {
  await page.locator("#lead-fullName").fill("ישראל ישראלי");
  await page.locator("#lead-phone").fill("050-0000000");
  await page.locator("#lead-consentContact").check();
  await page.locator("#consult button[type=submit]").click();
  await expect(page.getByText("סביבת הדגמה: הפרטים לא נשלחו")).toBeVisible();
});

test("lead form requires contact consent", async ({ page }) => {
  await page.locator("#lead-fullName").fill("ישראל ישראלי");
  await page.locator("#lead-phone").fill("050-0000000");
  await page.locator("#consult button[type=submit]").click();
  await expect(page.locator("#lead-consent-err")).toBeVisible();
  await expect(page.getByText("סביבת הדגמה: הפרטים לא נשלחו")).toHaveCount(0);
});

test("report page renders with the price", async ({ page }) => {
  await page.goto("/calculator/report");
  await expect(page.getByText("תוכנית אישית לבחירת דירה").first()).toBeVisible();
  await expect(page.getByText("1,598,595").first()).toBeVisible();
  const { sw, cw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  expect(sw).toBeLessThanOrEqual(cw);
});
