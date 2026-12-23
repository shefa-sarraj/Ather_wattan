import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";
import { imageSrc } from "./images";

// المعالم اللي إلها مجسّم بلا خلفية بـ public/assets/landmarks/<slug>.webp، مع مقاسه (عرض × طول).
// المعلم بلا مجسّم ما بيظهر بين «معالم أخرى».
const MODELS: Record<string, [number, number]> = {
  "dome-of-the-rock": [452, 320],
  "holy-sepulchre": [411, 245],
  "ibrahimi-mosque": [415, 195],
  "nablus-old-city": [429, 222],
  "nativity-church": [422, 203],
  "old-jaffa": [492, 334],
  "omari-mosque": [490, 331],
  "tell-es-sultan": [501, 278],
};

export type Model = { src: string; width: number; height: number };

export function modelOf(slug: string): Model | null {
  const size = MODELS[slug];
  return size ? { src: `/assets/landmarks/${slug}.webp`, width: size[0], height: size[1] } : null;
}

export type LandmarkSummary = { slug: string; name: string; place: string; kind: string; summary: string };

export type Landmark = LandmarkSummary & {
  cityId: number | null;
  /** النص الطويل: كل سطر فقرة، ## عنوان، - عنصر قائمة. أول ## بيفصل المقدمة عن الباقي. */
  body: string;
  model: Model | null;
  videoUrl: string | null;
  photos: { src: string; alt: string }[];
  others: { slug: string; name: string; model: Model }[];
};

/** كل المعالم، للخريطة القديمة. */
export async function getLandmarks(): Promise<LandmarkSummary[]> {
  "use cache";
  cacheLife("days");
  cacheTag("landmarks");

  return sql<LandmarkSummary[]>`SELECT slug, name, place, kind, summary FROM landmarks ORDER BY id`;
}

/** معلم واحد مع صوره وثلاث معالم أخرى (من نفس المدينة أول، وبعدها اللي بعده بالترتيب). */
export async function getLandmark(slug: string): Promise<Landmark | null> {
  "use cache";
  cacheLife("days");
  cacheTag("landmarks", `landmark-${slug}`);

  const [row] = await sql<(LandmarkSummary & { id: number; cityId: number | null; body: string; videoLink: string | null })[]>`
    SELECT id, slug, name, place, kind, summary, city_id, body, video_link FROM landmarks WHERE slug = ${slug}`;
  if (!row) return null;

  const [photos, others] = await Promise.all([
    sql<{ path: string; alt: string }[]>`
      SELECT path, alt FROM landmark_images WHERE landmark_id = ${row.id} ORDER BY sort_order, id`,
    sql<{ slug: string; name: string }[]>`
      SELECT slug, name FROM landmarks WHERE id <> ${row.id}
      ORDER BY CASE WHEN city_id = ${row.cityId} THEN 0 ELSE 1 END, CASE WHEN id <= ${row.id} THEN 1 ELSE 0 END, id`,
  ]);

  return {
    slug: row.slug,
    name: row.name,
    place: row.place,
    kind: row.kind,
    summary: row.summary,
    cityId: row.cityId,
    body: row.body,
    model: modelOf(slug),
    videoUrl: row.videoLink?.trim() || null,
    photos: photos.flatMap(({ path, alt }) => {
      const src = imageSrc(path);
      return src ? [{ src, alt }] : [];
    }),
    others: others
      .flatMap((other) => {
        const model = modelOf(other.slug);
        return model ? [{ ...other, model }] : [];
      })
      .slice(0, 3),
  };
}
