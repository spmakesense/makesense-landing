import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// All data used here is the built-in synthetic example. No real client data.

test.beforeEach(async ({ page }) => {
  // Part switches scroll smoothly; without motion a click is not racing that scroll (the app honours reduced motion).
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/calculator");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Part 1 opens as a questionnaire; most tests work with the full form (the choice is remembered across reloads).
  if (!test.info().title.startsWith("questionnaire")) await page.getByRole("button", { name: "כל השדות בטופס אחד" }).click();
});

// The page has two parts: 1 setup (data entry), 2 the report's data. Only one is rendered at a time.
const results = async (page: import("@playwright/test").Page) => {
  await page.getByTestId("header-parts").getByRole("button", { name: /נתוני הדוח/ }).click();
  await expect(page.locator("#prices")).toBeAttached();
};
const setup = async (page: import("@playwright/test").Page) => {
  await page.getByTestId("header-parts").getByRole("button", { name: /הזנת פרטים/ }).click();
  await expect(page.locator("#project")).toBeAttached();
};

// The price comparison is a table on wide screens and one card per apartment type on narrow screens.
const priceRow = (page: import("@playwright/test").Page, title: string) =>
  page.locator("#prices").locator("[data-testid=price-cards] > li, table tbody tr").filter({ hasText: title, visible: true }).first();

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
  await results(page);
  const row = priceRow(page, "4 חדרים");
  await expect(row).toContainText("1,598,595");
  await setup(page);
  await cap.fill("500000");
  await cap.blur();
  await results(page);
  await expect(row).toContainText("1,698,595");
});

test("discount cap accepts any amount, and an empty cap asks for a value", async ({ page }) => {
  const cap = page.getByLabel("תקרת הנחה");
  await cap.fill("700000");
  await cap.blur();
  await results(page);
  const row = priceRow(page, "4 חדרים");
  await expect(row).toContainText("1,498,595");
  await setup(page);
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
  // The price itself is listed once, in part 2.
  await expect(toggle).toContainText("המחיר חושב");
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
  await results(page);
  const row = priceRow(page, "4 חדרים");
  await expect(row).toContainText("110 מ״ר");
});

test("the price comparison shows the discount of each apartment type", async ({ page }) => {
  await results(page);
  // 4 rooms: discount from the base price = 270,185 ₪
  await expect(priceRow(page, "4 חדרים")).toContainText("270,185");
});

test("missing values are shown as a dash, never as zero", async ({ page }) => {
  await results(page);
  const row = priceRow(page, "4 חדרים");
  await expect(row).toContainText("—");
});

test("no serious or critical axe violations in either part", async ({ page }) => {
  // @axe-core/playwright types target a slightly older Page interface; runtime API is compatible.
  const scan = async () => {
    const r = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).withTags(["wcag2a", "wcag2aa"]).analyze();
    return r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`);
  };
  expect(await scan()).toEqual([]);
  await results(page);
  expect(await scan()).toEqual([]);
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

test("every table fits its screen without horizontal scrolling (collapsed sections opened)", async ({ page }) => {
  const check = async () => {
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll("main table")]
        .filter((t) => (t as HTMLElement).offsetParent !== null && !t.closest("[inert]"))
        .filter((t) => (t as HTMLElement).scrollWidth > t.parentElement!.clientWidth + 1)
        .map((t) => t.closest("[aria-label]")?.getAttribute("aria-label") ?? "table"),
    );
    expect(overflowing).toEqual([]);
    const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(sw).toBeLessThanOrEqual(cw);
  };
  await check();
  await results(page);
  await check();
});

test("sensitivity analyses start collapsed and open on request", async ({ page }) => {
  await results(page);
  for (const id of ["rate-sensitivity", "rental-sensitivity"]) {
    const box = page.getByTestId(id);
    await expect(box).not.toHaveAttribute("open", "");
    await box.locator("summary").click();
    await expect(box).toHaveAttribute("open", "");
  }
  await expect(page.getByRole("region", { name: "טבלת רגישות לריבית" })).toBeVisible();
});

test("which apartment can you buy: each type is compared with the estimated maximum price", async ({ page }) => {
  await results(page);
  const list = page.getByTestId("which-apartment");
  await expect(page.getByRole("heading", { name: "איזו דירה אפשר לקנות?" })).toBeVisible();
  await expect(list.locator("li", { hasText: "4 חדרים" })).toContainText("בטווח המחיר המשוער");
  await expect(list.locator("li", { hasText: "5 חדרים" })).toContainText("מעל המחיר המשוער");
});

test("notes and meeting summary are saved in the browser and printed in the report", async ({ page }) => {
  await page.getByLabel("הערות", { exact: true }).fill("לבדוק כיווני אוויר");
  await page.getByLabel("סיכום הפגישה והצעדים הבאים").fill("להביא אישור עקרוני");
  await page.reload();
  await expect(page.getByLabel("הערות", { exact: true })).toHaveValue("לבדוק כיווני אוויר");
  await page.goto("/calculator/report");
  const notes = page.getByTestId("report-notes");
  await expect(notes).toContainText("לבדוק כיווני אוויר");
  await expect(notes).toContainText("להביא אישור עקרוני");
});

test("phone: chapter bar follows the page and the summary bar shows price and payment", async ({ page }, info) => {
  await expect(page.getByRole("navigation", { name: "פרקי המחשבון" })).toBeVisible();
  await results(page);
  await page.locator("#mortgage").scrollIntoViewIfNeeded();
  await expect(page.locator('[data-chip="mortgage"]')).toHaveAttribute("aria-current", "location");
  if (info.project.name === "desktop-1440") return;
  const bar = page.getByRole("link", { name: /מחיר .*החזר חודשי/ });
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("1,598,595");
});

test("purchase costs by category: the total updates, an empty item is not counted, the report lists the items", async ({ page }) => {
  const box = page.getByTestId("acquisition");
  await expect(box).toContainText("25,000");
  await box.locator("summary").click();
  const total = page.getByTestId("acquisition-total");
  await expect(total).toHaveText(/25,000/);
  await box.getByLabel("שמאות").fill("3500");
  await expect(total).toHaveText(/26,500/);
  await box.getByLabel("אחר", { exact: true }).fill("");
  await expect(total).toHaveText(/23,500/);
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw);
  await page.goto("/calculator/report");
  const rep = page.getByTestId("report-acquisition");
  await expect(rep).toContainText("שמאות");
  await expect(rep).not.toContainText("אחר");
});

test("contractor schedule: the first 20% is not linked, the rest shows indexation that follows the annual index rate", async ({ page }) => {
  await results(page);
  const sec = page.locator("#schedule");
  await sec.scrollIntoViewIfNeeded();
  const row = (label: string) => sec.locator("[data-testid=schedule-cards] > li, [data-testid=schedule-table] tbody tr").filter({ hasText: label, visible: true }).first();
  await expect(row("תוך 45 יום")).toContainText("לא צמוד");
  await expect(row("פעימה אחרונה")).not.toContainText("לא צמוד");
  const totals = sec.getByTestId("schedule-totals");
  const before = await totals.innerText();
  // The assumptions are entered in part 1; the link in the schedule chapter goes there.
  await sec.getByRole("link", { name: "שינוי ההנחות" }).click();
  const rate = page.locator("#schedule-setup").getByLabel("מדד תשומות שנתי משוער");
  await expect(rate).toBeVisible();
  await rate.fill("6");
  await results(page);
  await expect(page.getByTestId("schedule-totals")).not.toHaveText(before);
  await setup(page);
  await page.locator("#schedule-setup").getByLabel("מדד תשומות שנתי משוער").fill("");
  await results(page);
  await expect(page.locator("#schedule")).toContainText("לא הוזן מדד תשומות שנתי משוער");
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw);
});

test("report picker: an unticked comparison is left out of the report", async ({ page }) => {
  await page.goto("/calculator/report");
  await expect(page.getByTestId("report-schedule")).toBeVisible();
  await page.goto("/calculator");
  const picker = page.getByTestId("report-picker");
  await picker.getByLabel("לוח תשלומים והצמדה").uncheck();
  await picker.getByLabel("השוואת מחירים").uncheck();
  await results(page);
  await expect(page.getByTestId("report-picker-compact").getByLabel("לוח תשלומים והצמדה")).not.toBeChecked();
  await page.goto("/calculator/report");
  await expect(page.getByTestId("report-schedule")).toHaveCount(0);
  await expect(page.getByTestId("report-prices")).toHaveCount(0);
  await expect(page.getByTestId("report-mortgage")).toBeVisible();
});

test("two parts: setup first, results on request, deep link and the buttons at the end of each part", async ({ page }) => {
  // The part buttons scroll smoothly to the top of the new part; without motion the next click is not racing that scroll.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const tabs = page.getByTestId("part-tabs");
  await expect(tabs.getByRole("button", { name: /אפיון והזנת פרטים/ })).toHaveAttribute("aria-current", "step");
  await expect(page.locator("#project")).toBeVisible();
  await expect(page.locator("#prices")).toHaveCount(0);
  await page.getByRole("button", { name: "לצפייה בנתוני הדוח" }).click();
  await expect(tabs.getByRole("button", { name: /צפייה בנתוני הדוח/ })).toHaveAttribute("aria-current", "step");
  await expect(page.locator("#prices")).toBeVisible();
  await expect(page.locator("#project")).toHaveCount(0);
  await page.getByRole("button", { name: "חזרה להזנת הפרטים" }).click();
  await expect(page.locator("#project")).toBeVisible();
  // A chapter link of the other part switches parts.
  await page.getByRole("navigation", { name: "פרקי המחשבון" }).getByRole("button", { name: /נתוני הדוח/ }).click();
  await expect(page.locator('[data-chip="report"]')).toBeAttached();
  await page.goto("/calculator#mortgage");
  await expect(page.locator("#mortgage")).toBeVisible();
});

test("rent + mortgage chart: current rent, mortgage drawn by the schedule, mortgage-only view, manual mortgage amount", async ({ page }) => {
  await results(page);
  const box = page.getByTestId("cashflow");
  await box.scrollIntoViewIfNeeded();
  await expect(box.locator("svg[role=img]")).toBeVisible();
  await expect(box).toContainText("(לפי החישוב)");
  await expect(box).toContainText("חודשים");
  const summary = box.getByTestId("cashflow-summary");
  const both = await summary.innerText();
  await box.getByRole("button", { name: "משכנתה בלבד" }).click();
  await expect(box.getByRole("button", { name: "משכנתה בלבד" })).toHaveAttribute("aria-pressed", "true");
  await expect(summary).not.toHaveText(both);
  await setup(page);
  const sec = page.locator("#schedule-setup");
  await sec.getByLabel("שכר דירה שאתם משלמים היום").fill("");
  await sec.getByLabel("גובה המשכנתה").fill("900000");
  await results(page);
  await expect(page.getByTestId("cashflow")).toContainText("הוזנה ידנית");
  await expect(page.getByTestId("cashflow")).toContainText("לא הוזן שכר דירה נוכחי");
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw);
  await page.goto("/calculator/report");
  await expect(page.getByTestId("report-cashflow")).toBeVisible();
});

test("mortgage guide: a separate page with the road map, key figures and sources, linked from the calculator", async ({ page }) => {
  await results(page);
  await page.getByTestId("mortgage-guide-link").click();
  await expect(page).toHaveURL(/\/mortgage-guide$/);
  await expect(page.getByRole("heading", { level: 1, name: "המשכנתה שלכם, צעד אחר צעד" })).toBeVisible();
  await expect(page.getByTestId("road-map").locator("> li")).toHaveCount(9);
  await expect(page.getByTestId("key-facts")).toContainText("עד 75%");
  await expect(page.getByText("נדרשת בדיקת זכאות למימון מול היועץ והבנק").first()).toBeVisible();
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw);
  const r = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("info buttons: every input in part 1 has an 'i' that opens an explanation of what to enter", async ({ page }) => {
  const fields = page.locator("#project, #apartments, #finance, #schedule-setup, #rental-setup, #notes").locator("input:visible, select:visible, textarea:visible");
  const missing = await fields.evaluateAll((els) =>
    els
      .filter((el) => !["checkbox", "radio"].includes((el as HTMLInputElement).type))
      // The exact-amount box of a slider shares the slider's label and "i".
      .filter((el) => !(el.getAttribute("aria-label") ?? "").endsWith("סכום מדויק"))
      .map((el) => document.querySelector(`label[for="${el.id}"]`))
      .filter((l) => !l?.parentElement?.querySelector("[data-testid=info-tip]"))
      .map((l) => l?.textContent ?? "(no label)"),
  );
  expect(missing).toEqual([]);
  const tip = page.locator("#finance label", { hasText: "הון עצמי זמין כעת" }).locator("xpath=..").getByTestId("info-tip");
  await tip.scrollIntoViewIfNeeded();
  await expect(tip).toHaveAttribute("aria-expanded", "false");
  await tip.click();
  await expect(tip).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`#${await tip.getAttribute("aria-controls")}`)).toContainText("כסף נזיל");
  await tip.click();
  await expect(tip).toHaveAttribute("aria-expanded", "false");
});

test("financing tiers: up to 1,675,000 needs 100,000 equity; above 2,100,000 needs 25%; a single ratio can replace them", async ({ page }) => {
  await expect(page.getByTestId("financing-rule")).toContainText("עד 1,675,000 ₪: הון עצמי 100,000 ₪");
  await results(page);
  const box = page.locator("#mortgage");
  await expect(box).toContainText("1,498,595"); // 1,598,595 − 100,000 maximum mortgage
  await setup(page);
  await page.getByLabel("איך מחושב ההון העצמי הנדרש").selectOption("ratio");
  await expect(page.getByLabel("שיעור מימון")).toHaveValue("75");
});

test("construction payment table under the chart: periods, total until delivery, and the row from delivery", async ({ page }) => {
  await results(page);
  const t = page.getByTestId("cashflow").getByTestId("cashflow-periods");
  await t.scrollIntoViewIfNeeded();
  await expect(t).toContainText("שכירות לחודש");
  await expect(page.getByTestId("cashflow").getByTestId("cashflow-periods-total")).toContainText("סה״כ עד המסירה");
  await expect(t).toContainText("מהמסירה");
  await page.getByTestId("cashflow").getByRole("button", { name: "משכנתה בלבד" }).click();
  await expect(t).not.toContainText("שכירות לחודש");
});

test("report prints on A4 without cut tables", async ({ page }) => {
  await page.goto("/calculator/report");
  await expect(page.getByTestId("report-schedule")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await page.setViewportSize({ width: 700, height: 1000 }); // ≈ A4 text width at 96 dpi (210 − 24 mm)
  const cut = await page.locator("article table").evaluateAll((ts) =>
    ts.filter((t) => t.getBoundingClientRect().right > document.documentElement.clientWidth + 1 || t.getBoundingClientRect().left < -1).length,
  );
  expect(cut).toBe(0);
  await expect(page.getByTestId("report-cashflow").getByTestId("cashflow-periods")).toBeVisible();
});

test("questionnaire: one question at a time, a tap moves on, and the last step opens the report's data", async ({ page }) => {
  const wz = page.getByTestId("wizard");
  await expect(wz).toBeVisible();
  await expect(page.locator("#project")).toHaveCount(0);
  await expect(page.getByTestId("wizard-progress")).toContainText("שאלה 1 מתוך");
  await expect(wz.getByRole("heading", { level: 2 })).toHaveText("מה המחיר למ״ר באתר ההגרלה?");
  await wz.getByRole("button", { name: "הבא" }).click();
  // Rooms: 6 off, then on again.
  await expect(wz.getByRole("heading", { level: 2 })).toHaveText("אילו דירות מעניינות אתכם?");
  const six = wz.getByRole("checkbox", { name: /6/ });
  await expect(six).toBeChecked();
  await six.uncheck({ force: true });
  await expect(six).not.toBeChecked();
  await six.check({ force: true });
  await wz.getByRole("button", { name: "הקודם" }).click();
  await expect(wz.getByRole("heading", { level: 2 })).toHaveText("מה המחיר למ״ר באתר ההגרלה?");
  // Go to the end.
  for (let i = 0; i < 20; i++) {
    const done = wz.getByRole("button", { name: "לצפייה בנתוני הדוח" });
    if (await done.isVisible()) break;
    await wz.getByRole("button", { name: /^(הבא|המשך)/ }).click();
  }
  await expect(wz.getByRole("heading", { level: 2 })).toHaveText("מה ייכנס לדוח?");
  await wz.getByRole("button", { name: "לצפייה בנתוני הדוח" }).click();
  await expect(page.locator("#prices")).toBeVisible();
  const r = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("questionnaire income step: sliders in 500 steps, max mortgage, required income and the 40% ceiling", async ({ page }) => {
  const wz = page.getByTestId("wizard");
  for (let i = 0; i < 12; i++) {
    if ((await wz.getByRole("heading", { level: 2 }).textContent()) === "מה ההכנסות וההתחייבויות שלכם?") break;
    await wz.getByRole("button", { name: /^(הבא|המשך)/ }).click();
  }
  const income = page.getByRole("slider", { name: "הכנסה חודשית נטו של משק הבית" });
  await expect(income).toHaveAttribute("step", "500");
  await expect(income).toHaveValue("24000");
  const maxM = page.getByTestId("max-mortgage-by-income");
  const before = await maxM.textContent();
  await page.getByRole("button", { name: "הוספת 500 ₪" }).first().click();
  await expect(income).toHaveValue("24500");
  await expect(maxM).not.toHaveText(before!);
  await expect(page.getByTestId("required-income-value")).toContainText("₪");
  // A big obligation shows how much income is missing.
  await page.getByRole("slider", { name: "התחייבויות חודשיות קיימות" }).fill("12000");
  await expect(page.getByTestId("required-income")).toContainText("חסרים");
  const cap = page.getByLabel("תקרת החזר מההכנסה הפנויה");
  await cap.fill("45");
  await expect(page.getByTestId("income-capacity")).toContainText("עד 40%");
  await cap.fill("40");
  await expect(page.getByTestId("income-capacity")).not.toContainText("תקרת ההחזר חייבת");
});

test("prices are listed once: no second price list in the mortgage, rental or part-1 sections", async ({ page }) => {
  await expect(page.locator("#apartments")).not.toContainText("1,598,595");
  await results(page);
  await expect(page.getByTestId("which-apartment")).not.toContainText("1,598,595");
  await expect(page.locator("#rental")).not.toContainText("השוואה חזותית");
  await expect(page.locator("#prices")).not.toContainText("השוואה חזותית");
  await expect(page.getByTestId("price-explain")).toBeVisible();
});


test("part 1 has no program, pricing-method or price-source choice, and only three lottery details", async ({ page }) => {
  const setup = page.locator("[data-part-body]");
  for (const label of ["סוג התוכנית", "שיטת התמחור", "מקור נתוני המחיר", "שם הפרויקט", "שכונה", "שם היזם", "מספר מכרז", "מספר מתחם"]) {
    await expect(setup.getByLabel(label, { exact: true })).toHaveCount(0);
  }
  await page.getByText("פרטי ההגרלה", { exact: true }).click();
  for (const label of ["מספר הגרלה", "יישוב", "המיקום שלכם בתור הבחירה"]) {
    await expect(page.locator("#project").getByLabel(label, { exact: true })).toBeVisible();
  }
});
