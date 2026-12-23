import "server-only";
import bcrypt from "bcryptjs";
import { sql } from "./db";
import type { User } from "./session";

// الحسابات: نفس جدول users ونفس تشفير bcrypt اللي كان PHP بيستعمله، فكل الحسابات القديمة بتضل شغالة.

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;

/** صاحب الإيميل إذا كلمة السر صح، وإلا null. */
export async function checkPassword(email: string, password: string): Promise<User | null> {
  const [row] = await sql<{ id: number; username: string; password: string; role: User["role"] }[]>`
    SELECT id, username, password, role FROM users WHERE email = ${email}`;
  if (!row || !(await bcrypt.compare(password, row.password))) return null;
  return { id: row.id, name: row.username, role: row.role };
}

/** حساب جديد. بترجع false إذا الاسم أو الإيميل مستعمل. */
export async function createUser(username: string, email: string, password: string): Promise<boolean> {
  try {
    await sql`INSERT INTO users (username, email, password) VALUES (${username}, ${email}, ${await bcrypt.hash(password, 10)})`;
    return true;
  } catch (error) {
    if ((error as { code?: string }).code === "23505") return false; // قيمة مكررة
    throw error;
  }
}

// محاولات الدخول الغلط: 5 خلال ربع ساعة لنفس الإيميل من نفس الجهاز، وبعدها لازم ينطر

export async function tooManyAttempts(email: string, ip: string): Promise<boolean> {
  const [{ total }] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM login_attempts
    WHERE email = ${email} AND ip = ${ip} AND attempted_at > localtimestamp - make_interval(mins => ${WINDOW_MINUTES})`;
  return total >= MAX_ATTEMPTS;
}

export async function recordFailedAttempt(email: string, ip: string) {
  await sql`INSERT INTO login_attempts (email, ip, attempted_at) VALUES (${email}, ${ip}, localtimestamp)`;
  await sql`DELETE FROM login_attempts WHERE attempted_at < localtimestamp - interval '1 day'`;
}

export async function clearAttempts(email: string, ip: string) {
  await sql`DELETE FROM login_attempts WHERE email = ${email} AND ip = ${ip}`;
}

/** صلاحية الحساب من قاعدة البيانات نفسها (مش من الكوكي)، فسحب الصلاحية بيسري فوراً. */
export async function isAdmin(userId: number): Promise<boolean> {
  const [row] = await sql<{ role: string }[]>`SELECT role FROM users WHERE id = ${userId}`;
  return row?.role === "admin";
}
