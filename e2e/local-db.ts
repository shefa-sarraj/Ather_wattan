import postgres from "postgres";

// قاعدة البيانات اللي على الجهاز بس: الفحص بيعمل حساب تجريبي وبيمسحه، فممنوع يلمس قاعدة حقيقية
export function localDb() {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("e2e tests only run against a local database");
  return postgres(url.toString(), { max: 1 });
}
