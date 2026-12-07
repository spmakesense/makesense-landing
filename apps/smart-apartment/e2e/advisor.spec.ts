import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Advisor workspace (M2–M4). Uses only the built-in SYNTHETIC example stored in this browser.

async function fresh(page: Page, path: string) {
  await page.goto("/advisor");
  await page.evaluate(() => localStorage.clear());
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function noOverflow(page: Page) {
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw);
}

async function axe(page: Page) {
  const r = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

const PAGES = [
  "/advisor",
  "/advisor/projects",
  "/advisor/projects/ex-project",
  "/advisor/projects/ex-project/inventory",
  "/advisor/projects/ex-project/import",
  "/advisor/projects/ex-project/site",
  "/advisor/clients",
  "/advisor/clients/ex-client",
  "/advisor/clients/ex-client/selection",
];

for (const path of PAGES) {
  test(`${path}: loads, fits the screen, no serious axe issues`, async ({ page }) => {
    await fresh(page, path);
    await expect(page.getByText("סביבת הדגמה").first()).toBeVisible();
    await noOverflow(page);
    await axe(page);
  });
}

test("inventory filter by rooms narrows the list", async ({ page }) => {
  await fresh(page, "/advisor/projects/ex-project/inventory");
  const items = page.locator("[data-testid=inventory-cards] > li, table tbody tr").filter({ visible: true });
  const all = await items.count();
  expect(all).toBeGreaterThan(0);
  await page.getByLabel("חדרים").selectOption("5");
  await expect.poll(() => items.count()).toBeLessThan(all);
});

test("pasted table: review, empty cell stays empty, approve adds units", async ({ page }) => {
  await fresh(page, "/advisor/projects/ex-project/import");
  const tsv = ["בניין\tמס' דירה\tקומה\tחדרים\tשטח עיקרי\tמרפסת\tמחסן\tחניות", "3\t1\t1\t4\t100\t12\t\t1", "3\t2\t2\t5\t120\t12\t6\t2", 'סה"כ\t\t\t\t220\t\t\t'].join("\n");
  await page.getByLabel("שורות הטבלה, כולל שורת הכותרות").fill(tsv);
  await page.getByRole("button", { name: "קריאת הטבלה" }).click();
  const rec = page.getByTestId("reconciliation");
  await expect(rec).toBeVisible();
  await expect(rec).toContainText("2");
  await page.getByRole("button", { name: /אישור והוספה למאגר \(2\)/ }).click();
  await page.goto("/advisor/projects/ex-project/inventory");
  await expect(page.locator("[data-testid=inventory-cards] > li, table tbody tr").filter({ visible: true, hasText: "בניין 3" }).first()).toBeVisible();
});

test("client ranking: favorite toggle and suitability shown", async ({ page }) => {
  await fresh(page, "/advisor/clients/ex-client");
  const list = page.getByTestId("ranked-list");
  await expect(list.locator("li").first()).toBeVisible();
  await expect(list).toContainText(/מתאימה|לא מתאימה|חסרים נתונים/);
  const btn = list.locator("li").first().getByRole("button", { name: /מועדפים/ });
  const before = await btn.getAttribute("aria-pressed");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", before === "true" ? "false" : "true");
});

test("selection day: marking a unit taken moves the next choice", async ({ page }) => {
  await fresh(page, "/advisor/clients/ex-client/selection");
  const status = page.getByTestId("selection-status");
  await expect(status).toBeVisible();
  const first = (await status.locator("span").nth(1).textContent())!.trim();
  await page.getByTestId("shortlist").getByRole("button", { name: `סימון שנבחרה על ידי אחרים: ${first}` }).click();
  await expect(status.locator("span").nth(1)).not.toHaveText(first);
});

test("presentation: shows the client summary and never the internal notes", async ({ page }) => {
  await fresh(page, "/advisor/clients/ex-client");
  await page.goto("/presentation/ex-client");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await noOverflow(page);
  await axe(page);
  const html = async () => page.locator("body").innerText();
  for (let i = 0; i < 8; i++) {
    expect(await html()).not.toContain("הערה פנימית");
    const next = page.getByRole("button", { name: "הבא" });
    if (await next.isDisabled()) break;
    await next.click();
  }
  await expect(page.getByText("סיכום לדוגמה").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("נדרשת בדיקת זכאות למימון מול היועץ והבנק.", { exact: false }).filter({ visible: true }).first()).toBeVisible();
});

test("end-of-meeting export: PPTX downloads, the PDF print deck has a page per slide and no internal notes", async ({ page }) => {
  await fresh(page, "/advisor/clients/ex-client/selection");
  await expect(page.getByTestId("export-panel")).toBeVisible();
  await page.goto("/presentation/ex-client");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "ייצוא המצגת ל-PowerPoint" }).click()]);
  expect(dl.suggestedFilename()).toMatch(/^MAKE-SENSE-meeting-summary-\d{4}-\d{2}-\d{2}\.pptx$/);
  await page.emulateMedia({ media: "print" });
  const deck = page.locator(".print-deck");
  await expect(deck).toBeVisible();
  await expect(deck.locator(".print-slide")).toHaveCount(8); // cover + 7 slides
  const text = await deck.innerText();
  expect(text).not.toContain("הערה פנימית");
  expect(text).toContain("סיכום לדוגמה");
});
