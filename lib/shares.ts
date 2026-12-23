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
