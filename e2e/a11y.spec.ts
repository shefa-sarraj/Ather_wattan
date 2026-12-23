import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// سهولة الاستخدام لكل الناس (WCAG 2.2 AA): تباين الألوان، أسماء الأزرار والصور، ترتيب العناوين، ...
const PAGES = ["/", "/cities", "/cities/1", "/cities/4/heritage", "/landmarks", "/landmarks/dome-of-the-rock", "/shares", "/login", "/register", "/nothing-here"];

for (const path of PAGES) {
  test(`${path} سهلة الاستخدام`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // الألوان بشكلها الأخير، مش بنص حركة
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const found = violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join("\n    ")}`);
    expect(found, found.join("\n")).toEqual([]);
  });
}

test("الموقع بيمشي بالكيبورد", async ({ page, isMobile }) => {
  await page.goto("/");
  // أول Tab: رابط «انتقل إلى المحتوى» بيبين
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "انتقل إلى المحتوى" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();

  if (isMobile) {
    // زر القائمة بينفتح بالكيبورد
    const menu = page.getByRole("button", { name: "القائمة" });
    await menu.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("navigation", { name: "القائمة الرئيسية" }).getByRole("link", { name: "المدن" })).toBeVisible();
  }

  // كتاب المدينة بيقلّب بالكيبورد، وكل زر إله حلقة تركيز ظاهرة
  await page.goto("/cities/1");
  const next = page.getByRole("button", { name: "الصفحة التالية" });
  await next.focus();
  const outline = await next.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page.getByText(/^2 من \d+$/)).toBeVisible();
});
