import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";
import { imageSrc } from "./images";
import { cleanText } from "./text";

export type Share = {
  id: number;
  kind: string;
  city: string;
  content: string;
  image: string | null;
  author: string;
  createdAt: Date;
};

/** آخر 100 مشاركة وافقت عليها الإدارة، الأحدث أول. */
export async function getApprovedShares(): Promise<Share[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("shares");

  const rows = await sql<{ id: number; contentType: string; cityName: string; content: string | null; image: string | null; username: string; createdAt: Date }[]>`
    SELECT uc.id, uc.content_type, c.name AS city_name, uc.content, uc.image, u.username, uc.created_at
    FROM user_contributions uc
    JOIN cities c ON c.id = uc.city_id
    JOIN users u ON u.id = uc.user_id
    WHERE uc.status = 'approved'
    ORDER BY uc.created_at DESC
    LIMIT 100`;

  return rows.map((row) => ({
    id: row.id,
    kind: row.contentType,
    city: cleanText(row.cityName),
    content: (row.content ?? "").trim(),
    image: imageSrc(row.image),
    author: row.username,
    createdAt: row.createdAt,
  }));
}

/** أنواع المشاركات اللي بيقدر الزائر يختار منها. */
export const SHARE_KINDS = ["قصة شعبية", "وصفة أكل", "صورة حجر/تطريز", "موسيقى تراثية", "حرف يدوية"];

export type ShareStatus = "pending" | "approved" | "rejected";
export type MyShare = { id: number; kind: string; city: string; status: ShareStatus; note: string | null; createdAt: Date };

/** مشاركات الزائر نفسه، كلها، الأحدث أول. */
export async function getMyShares(userId: number): Promise<MyShare[]> {
  const rows = await sql<{ id: number; contentType: string; cityName: string; status: ShareStatus; reviewNote: string | null; createdAt: Date }[]>`
    SELECT uc.id, uc.content_type, c.name AS city_name, uc.status, uc.review_note, uc.created_at
    FROM user_contributions uc JOIN cities c ON c.id = uc.city_id
    WHERE uc.user_id = ${userId}
    ORDER BY uc.id DESC`;
  return rows.map((row) => ({
    id: row.id,
    kind: row.contentType,
    city: cleanText(row.cityName),
    status: row.status,
    note: row.reviewNote,
    createdAt: row.createdAt,
  }));
}

/** مشاركة جديدة، بتستنى موافقة الإدارة. */
export async function addShare(share: { userId: number; cityId: number; kind: string; content: string; image: string | null }) {
  await sql`
    INSERT INTO user_contributions (user_id, city_id, content_type, content, image, status)
    VALUES (${share.userId}, ${share.cityId}, ${share.kind}, ${share.content}, ${share.image}, 'pending')`;
}

/** مشاركة كاملة للمراجعة. */
export type ShareForReview = Share & { note: string | null };

/** المشاركات بحالة معيّنة للمراجعة، الأقدم أول (50 بالمرة). */
export async function getSharesForReview(status: ShareStatus): Promise<ShareForReview[]> {
  const rows = await sql<{ id: number; contentType: string; cityName: string; content: string | null; image: string | null; username: string; createdAt: Date; reviewNote: string | null }[]>`
    SELECT uc.id, uc.content_type, c.name AS city_name, uc.content, uc.image, u.username, uc.created_at, uc.review_note
    FROM user_contributions uc
    JOIN cities c ON c.id = uc.city_id
    JOIN users u ON u.id = uc.user_id
    WHERE uc.status = ${status}
    ORDER BY uc.created_at
    LIMIT 50`;
  return rows.map((row) => ({
    id: row.id,
    kind: row.contentType,
    city: cleanText(row.cityName),
    content: (row.content ?? "").trim(),
    image: imageSrc(row.image),
    author: row.username,
    createdAt: row.createdAt,
    note: row.reviewNote,
  }));
}

/** عدد المشاركات بكل حالة. */
export async function countShares(): Promise<Record<ShareStatus, number>> {
  const rows = await sql<{ status: ShareStatus; total: number }[]>`
    SELECT status, COUNT(*)::int AS total FROM user_contributions GROUP BY status`;
  const counts = { pending: 0, approved: 0, rejected: 0 };
  for (const { status, total } of rows) if (status in counts) counts[status] = total;
  return counts;
}

/** قرار الإدارة: نشر، أو رفض مع سبب بيشوفه صاحب المشاركة. */
export async function decideShare(id: number, decision: "approved" | "rejected", note: string) {
  await sql`
    UPDATE user_contributions
    SET status = ${decision}, review_note = ${note || null}, reviewed_at = now()
    WHERE id = ${id}`;
}
