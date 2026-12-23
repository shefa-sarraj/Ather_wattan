import { expect, test } from "@playwright/test";

// كل صفحة عامة بتفتح، عنوانها صح، ما فيها أخطاء، وما بتطلع عن عرض الشاشة
const PAGES = [
  { path: "/", heading: "تراثنا حكاية وطن" },
  { path: "/cities", heading: "مدن فلسطين" },
  { path: "/cities/1", heading: "القدس" },
  { path: "/cities/4/heritage", heading: null },
  { path: "/landmarks", heading: "معالم فلسطين" },
  { path: "/landmarks/dome-of-the-rock", heading: "قبة الصخرة" },
  { path: "/shares", heading: "مشاركات الناس" },
  { path: "/login", heading: "تسجيل الدخول" },
  { path: "/register", heading: "إنشاء حساب" },
];

for (const { path, heading } of PAGES) {
  test(`${path} بتفتح سليمة`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    if (heading) await expect(page.locator("main h1").first()).toHaveText(heading);
    await page.waitForLoadState("networkidle");

    expect(errors).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "الصفحة أعرض من الشاشة").toBeLessThanOrEqual(0);
  });
}

test("كل الصور بتحمّل", async ({ page }) => {
  for (const path of ["/", "/cities/1", "/landmarks", "/landmarks/holy-sepulchre"]) {
    await page.goto(path);
    await page.evaluate(async () => {
      for (const image of document.images) image.loading = "eager";
      await Promise.all([...document.images].map((image) => image.decode().catch(() => null)));
    });
    const broken = await page.evaluate(() => [...document.images].filter((image) => image.complete && !image.naturalWidth).map((image) => image.src));
    expect(broken, path).toEqual([]);
  }
});

test.describe("الروابط القديمة بتنقل للجديدة", () => {
  const OLD = {
    "/index.php": "/",
    "/city.php": "/cities",
    "/about.php?id=4&s=heritage": "/cities/4/heritage",
    "/food.php?id=2": "/cities/2/food",
    "/landmarks.php": "/landmarks",
    "/landmark.php?id=dome-of-the-rock": "/landmarks/dome-of-the-rock",
    "/shared_history.php": "/shares",
  };
  for (const [from, to] of Object.entries(OLD)) {
    test(from, async ({ page }) => {
      await page.goto(from);
      expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(to);
    });
  }
});

test("الصفحة المش موجودة", async ({ page }) => {
  expect((await page.goto("/nothing-here"))?.status()).toBe(404);
  await expect(page.locator("main h1")).toHaveText("الصفحة غير موجودة");

  await page.goto("/landmarks/nothing");
  await expect(page.locator("main h1")).toHaveText("المعلم غير موجود");

  await page.goto("/cities/999");
  await expect(page.locator("main h1")).toHaveText("المدينة غير موجودة");
});

test("الصفحات الخاصة مسكّرة للزوار", async ({ page }) => {
  await page.goto("/share");
  await expect(page).toHaveURL(/\/login\?next=%2Fshare|\/login\?next=\/share/);

  await page.goto("/admin");
  await expect(page.locator("main h1")).toHaveText("الصفحة غير موجودة");
  await expect(page).toHaveTitle(/الصفحة غير موجودة/);
});

test("كتاب المدينة بيقلّب", async ({ page }) => {
  await page.goto("/cities/1");
  const count = page.getByText(/^1 من \d+$/);
  await expect(count).toBeVisible();
  await page.getByRole("button", { name: /الصفحة التالية|التالية/ }).first().click();
  await expect(page.getByText(/^2 من \d+$/)).toBeVisible();
});

test("البحث عن مدينة", async ({ page }) => {
  await page.goto("/cities");
  await page.getByRole("searchbox").fill("اريحا");
  await expect(page).toHaveURL(/q=/);
  await expect(page.getByRole("link", { name: "أريحا" }).or(page.getByRole("button", { name: "أريحا" })).first()).toBeVisible();
});
