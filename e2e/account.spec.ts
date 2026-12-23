import { randomBytes } from "node:crypto";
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
