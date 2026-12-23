"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, clearAttempts, createUser, recordFailedAttempt, tooManyAttempts } from "@/lib/accounts";
import { endSession, startSession } from "@/lib/session";

// خطوات الحساب اللي بتصير عالسيرفر. Next بيتأكد إنها جاية من نفس الموقع، فما بنحتاج csrf_token مثل PHP.

const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/** رابط الرجوع بعد الدخول: بس صفحة من نفس الموقع. */
const safeNext = (value: string) => (/^\/(?![/\\])/.test(value) ? value : "/");

export type LoginState = { email: string; error?: string; welcome?: { name: string; next: string } };

export async function logIn(_: LoginState, form: FormData): Promise<LoginState> {
  const email = field(form, "email").trim();
  const password = field(form, "password");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "";

  if (!email || !password) return { email, error: "الرجاء إدخال البريد الإلكتروني وكلمة المرور" };
  if (await tooManyAttempts(email, ip)) return { email, error: "محاولات كثيرة، يرجى الانتظار ربع ساعة ثم المحاولة مرة أخرى" };

  const user = await checkPassword(email, password);
  if (!user) {
    await recordFailedAttempt(email, ip);
    // رسالة وحدة للحالتين، عشان ما نكشف أي إيميل مسجّل
    return { email, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
  }

  await clearAttempts(email, ip);
  await startSession(user);
  // البوابة بتنفتح بالصفحة، وبعدها بتنقل الزائر لوين كان رايح
  return { email, welcome: { name: user.name, next: safeNext(field(form, "next")) } };
}

export type RegisterState = { username: string; email: string; error?: string; done?: boolean };

export async function register(_: RegisterState, form: FormData): Promise<RegisterState> {
  const username = field(form, "username").trim();
  const email = field(form, "email").trim();
  const password = field(form, "password");
  const kept = { username, email };

  const error =
    !username || !email || !password ? "الرجاء ملء جميع الحقول"
    : [...username].length > 100 ? "اسم المستخدم طويل جداً"
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "البريد الإلكتروني غير صحيح"
    : [...password].length < 8 ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل"
    : Buffer.byteLength(password) > 72 ? "كلمة المرور طويلة جداً" // bcrypt بيتجاهل اللي بعد 72 بايت
    : password !== field(form, "confirm") ? "كلمة المرور وتأكيدها غير متطابقين"
    : null;
  if (error) return { ...kept, error };

  if (!(await createUser(username, email, password))) return { ...kept, error: "اسم المستخدم أو البريد الإلكتروني مستخدم مسبقاً" };
  return { ...kept, done: true };
}

export async function logOut() {
  await endSession();
  redirect("/");
}
