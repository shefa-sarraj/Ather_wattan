import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "./db";
import { imageSrc } from "./images";
import { nextOnRoute, routeIndex } from "./route";
import { cleanText } from "./text";

export type CitySummary = { id: number; name: string; region: string };

/** قطعة بكتاب المدينة: أكلة أو قطعة تراث. */
export type BookEntry = { title: string; text: string; image: string | null };

export type CityBook = CitySummary & {
  history: string;
  video: { url: string; title: string } | null;
  landmarks: { slug: string; name: string; summary: string }[];
  food: { intro: string; entries: BookEntry[] } | null;
  heritage: { title: string; intro: string; entries: BookEntry[] }[];
  stories: { title: string; text: string; image: string | null }[];
  next: CitySummary | null;
};

const summary = (row: { id: number; name: string; region: string | null }): CitySummary => ({
  id: row.id,
  name: cleanText(row.name),
  region: cleanText(row.region),
});

/** كل المدن مرتّبة من الشمال للجنوب، على مسار الرحلة. */
export async function getCities(): Promise<CitySummary[]> {
  "use cache";
  cacheLife("days");
  cacheTag("cities");

  const rows = await sql<{ id: number; name: string; region: string | null }[]>`
    SELECT id, name, region FROM cities`;
  return rows.map(summary).sort((a, b) => routeIndex(a.id) - routeIndex(b.id));
}

/** كتاب المدينة كامل: حكايتها ومعالمها وأكلاتها وتراثها وقصصها والمدينة التالية. null إذا ما في مدينة بهالرقم. */
export async function getCityBook(id: number): Promise<CityBook | null> {
  "use cache";
  cacheLife("days");
  cacheTag("cities", `city-${id}`);

  const [city] = await sql<{ id: number; name: string; region: string | null; videoLink: string | null; videoTitle: string | null }[]>`
    SELECT id, name, region, video_link, video_title FROM cities WHERE id = ${id}`;
  if (!city) return null;

  const [info, landmarks, dishes, heritage, stories, next] = await Promise.all([
    sql<{ briefHistory: string | null }[]>`SELECT brief_history FROM city_info WHERE city_id = ${id}`,
    sql<{ slug: string; name: string; summary: string }[]>`
      SELECT slug, name, summary FROM landmarks WHERE city_id = ${id} ORDER BY id`,
    sql<{ dishName: string; dishDescription: string | null; pageDescription: string | null; image: string | null }[]>`
      SELECT dish_name, dish_description, page_description, image FROM city_food WHERE city_id = ${id} ORDER BY id`,
    sql<{ pageTitle: string; heritageTitle: string | null; heritageDescription: string | null; pageDescription: string | null; image: string | null }[]>`
      SELECT page_title, heritage_title, heritage_description, page_description, image
      FROM city_heritage WHERE city_id = ${id} ORDER BY id`,
    sql<{ storyTitle: string; storyText: string; image: string | null }[]>`
      SELECT story_title, story_text, image FROM city_stories WHERE city_id = ${id} ORDER BY id`,
    sql<{ id: number; name: string; region: string | null }[]>`
      SELECT id, name, region FROM cities WHERE id = ${nextOnRoute(id)}`,
  ]);

  // قطع التراث مجمّعة تحت عناوين صفحاتها (اللباس، الصناعات…)، بنفس ترتيب أول ظهور لكل عنوان
  const groups = new Map<string, { title: string; intro: string; entries: BookEntry[] }>();
  for (const item of heritage) {
    const key = item.pageTitle.trim();
    if (!groups.has(key)) groups.set(key, { title: cleanText(key), intro: cleanText(item.pageDescription), entries: [] });
    groups.get(key)!.entries.push({
      title: cleanText(item.heritageTitle),
      text: cleanText(item.heritageDescription),
      image: imageSrc(item.image),
    });
  }

  const videoUrl = city.videoLink?.trim();

  return {
    ...summary(city),
    history: info[0]?.briefHistory?.trim() ?? "",
    video: videoUrl ? { url: videoUrl, title: cleanText(city.videoTitle) || "فيديو عن المدينة" } : null,
    landmarks,
    food: dishes.length
      ? {
          intro: cleanText(dishes[0].pageDescription),
          entries: dishes.map((dish) => ({
            title: cleanText(dish.dishName),
            text: cleanText(dish.dishDescription),
            image: imageSrc(dish.image),
          })),
        }
      : null,
    heritage: [...groups.values()],
    stories: stories.map((story) => ({
      title: cleanText(story.storyTitle),
      text: cleanText(story.storyText),
      image: imageSrc(story.image),
    })),
    next: next[0] ? summary(next[0]) : null,
  };
}

/** أسماء المدن لقائمة «من أي مدينة؟»: القيمة زي ما هي بقاعدة البيانات، والاسم المعروض منظّف. */
export async function getCityNames(): Promise<{ value: string; label: string }[]> {
  "use cache";
  cacheLife("days");
  cacheTag("cities");

  const rows = await sql<{ name: string }[]>`SELECT name FROM cities ORDER BY name`;
  return rows.map(({ name }) => ({ value: name, label: cleanText(name) }));
}

/** رقم المدينة من اسمها (زي ما هو بقاعدة البيانات)، أو null. */
export async function findCityId(name: string): Promise<number | null> {
  const [row] = await sql<{ id: number }[]>`SELECT id FROM cities WHERE name = ${name}`;
  return row?.id ?? null;
}
