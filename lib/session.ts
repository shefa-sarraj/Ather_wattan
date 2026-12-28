import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

// جلسة الدخول: كوكي فيه مين الزائر، موقّع بمفتاح سري، فما حدا بيقدر يزوّره.
// الكوكي بيضل أسبوع، والمتصفح ما بيقدر يقرأه بالجافاسكربت (httpOnly).

export type User = { id: number; name: string; role: "user" | "admin" };

const COOKIE = "athar_session";
const WEEK = 7 * 24 * 60 * 60;

// المفتاح من SESSION_SECRET إذا انحط. بلاه بنطلّعه من رابط قاعدة البيانات، لأنه كمان سري
// وما حدا بيعرفه غير الاستضافة. تغيير كلمة سر القاعدة بيطلّع الكل من حساباتهم مرة وحدة.
function secret() {
  const value = process.env.SESSION_SECRET;
  if (value && value.length >= 32) return value;
  const db = process.env.DATABASE_URL;
  if (!db) throw new Error("SESSION_SECRET or DATABASE_URL is needed to sign sessions (see .env.example)");
  return createHmac("sha256", db).update("athar-session").digest("base64url");
}

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

/** الزائر الداخل، أو null. */
export async function getUser(): Promise<User | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  const [body, mac] = raw?.split(".") ?? [];
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const { user, until } = JSON.parse(Buffer.from(body, "base64url").toString()) as { user: User; until: number };
  await io(); // الساعة بتنقرا وقت الطلب، مش وقت بناء الصفحة
  return until > Date.now() ? user : null;
}

export async function startSession(user: User) {
  const body = Buffer.from(JSON.stringify({ user, until: Date.now() + WEEK * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** للفحص السريع قبل الصفحة (proxy.ts): في كوكي جلسة ولا لأ. التحقق الكامل بيصير بالصفحة نفسها. */
export const SESSION_COOKIE = COOKIE;
