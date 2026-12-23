import "server-only";
import postgres from "postgres";

// الاتصال بقاعدة البيانات (PostgreSQL). الرابط من DATABASE_URL: محلياً بـ .env.local، وعلى الاستضافة من إعداداتها.
// الأعمدة بترجع بأسماء camelCase: cover_image ← coverImage.

declare global {
  var athar: postgres.Sql | undefined;
}

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL مش معرّف. حطيه بملف .env.local");
  // على الاستضافة في نسخ كتير من الموقع شغّالة مع بعض، وAiven المجاني بيسمح باتصالات قليلة
  const max = process.env.VERCEL ? 2 : 5;
  return postgres(url, { max, idle_timeout: 20, transform: postgres.camel });
}

// اتصال واحد بيضل عايش، حتى لما يتحدّث الكود أثناء التطوير
export const sql = (globalThis.athar ??= connect());
