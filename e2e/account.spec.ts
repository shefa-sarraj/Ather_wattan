import { randomBytes } from "node:crypto";
import { rm } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { localDb } from "./local-db";

// رحلة زائر كاملة: حساب جديد، دخول غلط ثم صح من البوابة، مشاركة، وموافقة المدير عليها.
// الحساب التجريبي بينمسح بالآخر مع كل إشي عمله.
test.describe.configure({ mode: "serial" });

const sql = localDb();
const email = `e2e-${Date.now()}@example.test`;
const name = "زائر الفحص";
const password = randomBytes(12).toString("base64url");
const story = `حكاية من الفحص التلقائي ${Date.now()}`;

test.afterAll(async () => {
  const images = await sql<{ image: string }[]>`
    SELECT image FROM user_contributions
    WHERE image LIKE 'uploads/%' AND user_id IN (SELECT id FROM users WHERE email = ${email})`;
  for (const { image } of images) await rm(`public/${image}`, { force: true });
  await sql`DELETE FROM user_contributions WHERE user_id IN (SELECT id FROM users WHERE email = ${email})`;
  await sql`DELETE FROM login_attempts WHERE email = ${email}`;
  await sql`DELETE FROM users WHERE email = ${email}`;
  await sql.end();
});

test("حساب جديد", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("الاسم الذي يظهر مع مشاركاتك").fill(name);
  await page.getByLabel("البريد الإلكتروني").fill(email);
  await page.getByLabel("كلمة المرور", { exact: true }).fill(password);
  await page.getByLabel("تأكيد كلمة المرور").fill(`${password}x`);
  await page.getByRole("button", { name: "إنشاء حساب" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("كلمة المرور وتأكيدها غير متطابقين");

  await page.getByLabel("كلمة المرور", { exact: true }).fill(password);
  await page.getByLabel("تأكيد كلمة المرور").fill(password);
  await page.getByRole("button", { name: "إنشاء حساب" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("تم إنشاء الحساب");

  await page.goto("/register");
  await page.getByLabel("الاسم الذي يظهر مع مشاركاتك").fill("اسم تاني");
  await page.getByLabel("البريد الإلكتروني").fill(email);
  await page.getByLabel("كلمة المرور", { exact: true }).fill(password);
  await page.getByLabel("تأكيد كلمة المرور").fill(password);
  await page.getByRole("button", { name: "إنشاء حساب" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("اسم المستخدم أو البريد الإلكتروني مستخدم مسبقاً");
});

test("الدخول والمشاركة والمراجعة", async ({ page }) => {
  // «شارك تراثك» بتطلب الدخول، والبوابة بترجّع الزائر لهون
  await page.goto("/share");
  await page.getByLabel("البريد الإلكتروني").fill(email);
  await page.getByLabel("كلمة المرور").fill("wrong-password");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("البريد الإلكتروني أو كلمة المرور غير صحيحة");
  await expect(page.getByLabel("البريد الإلكتروني")).toHaveValue(email);

  await page.getByLabel("كلمة المرور").fill(password);
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page.getByRole("heading", { name: `أهلاً، ${name}` })).toBeVisible();
  await page.waitForURL("**/share", { timeout: 15_000 });
  await expect(page.getByRole("button", { name: `خروج (${name})` })).toBeAttached();

  await page.getByText("وصفة أكل").click();
  await page.getByLabel("احكيلنا").fill(story);

  // صورة 4.3 ميغابايت: المتصفح بيصغّرها لتحت 4 قبل ما تنبعت (حد الاستضافة 4.5)
  const sizes = await page.evaluate(async () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 1300, height: 1100 });
    const context = canvas.getContext("2d")!;
    const noise = context.createImageData(1300, 1100);
    for (let i = 0; i < noise.data.length; i++) noise.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
    context.putImageData(noise, 0, 0);
    const blob = await new Promise<Blob>((done) => canvas.toBlob((b) => done(b!), "image/png"));
    const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
    const list = new DataTransfer();
    list.items.add(new File([blob], "big.png", { type: "image/png" }));
    input.files = list.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((done) => setTimeout(done, 3000));
    return [blob.size, input.files![0].size];
  });
  expect(sizes[0]).toBeGreaterThan(4 * 1024 * 1024);
  expect(sizes[1]).toBeLessThanOrEqual(4 * 1024 * 1024);
  await expect(page.getByAltText("معاينة الصورة المختارة")).toBeVisible();
  await page.getByRole("button", { name: "أرسل المشاركة" }).click();
  await expect(page.getByRole("main").getByRole("status").filter({ hasText: "تم إرسال مشاركتك" })).toBeVisible();
  await expect(page.locator("section li").filter({ hasText: "وصفة أكل" }).first()).toContainText("قيد المراجعة");

  // المدير بيوافق، فبتطلع عاللوح فوراً
  await sql`UPDATE users SET role = 'admin' WHERE email = ${email}`;
  await page.goto("/admin");
  const card = page.locator("article").filter({ hasText: story });
  await card.getByRole("button", { name: "نشر المشاركة" }).click();
  await expect(page.getByRole("main").getByRole("status").filter({ hasText: "نُشرت المشاركة." })).toBeVisible();

  await page.goto("/shares");
  await expect(page.locator("article").filter({ hasText: story })).toBeVisible();

  // الخروج
  await page.getByRole("button", { name: `خروج (${name})` }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await expect(page.getByRole("link", { name: "دخول" })).toBeAttached();
});
