import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CityBook, EmptyBook, type BookSection } from "@/components/heritage/CityBook";
import { About, Food, Heritage, Stories } from "@/components/heritage/CityBookPages";
import styles from "@/components/heritage/book.module.css";
import { button } from "@/components/ui/button";
import { getCities, getCityBook } from "@/lib/cities";
import { excerpt } from "@/lib/text";

// صفحة المدينة: /cities/1 حكايتها، و /cities/1/food أكلاتها، و heritage تراثها، و stories قصصها
const SECTIONS = ["about", "food", "heritage", "stories"] as const;
type Section = (typeof SECTIONS)[number];

export async function generateStaticParams() {
  const cities = await getCities();
  return cities.flatMap(({ id }) =>
    SECTIONS.map((section) => ({ id: String(id), section: section === "about" ? undefined : [section] })),
  );
}

/** المدينة والقسم المفتوح من الرابط، أو null إذا الرابط غلط. */
async function find(params: PageProps<"/cities/[id]/[[...section]]">["params"]) {
  const { id, section = [] } = await params;
  const open = (section.length === 0 ? "about" : section.length === 1 ? section[0] : "") as Section;
  if (!/^\d+$/.test(id) || !SECTIONS.includes(open)) return null;
  const city = await getCityBook(Number(id));
  return city && { city, open };
}

async function load(params: PageProps<"/cities/[id]/[[...section]]">["params"]) {
  return (await find(params)) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/cities/[id]/[[...section]]">): Promise<Metadata> {
  const found = await find(params);
  if (!found) return { title: "المدينة غير موجودة" };
  const { city, open } = found;
  const titles: Record<Section, string> = {
    about: city.name,
    food: `أكلات ${city.name}`,
    heritage: `تراث ${city.name}`,
    stories: `قصص ${city.name}`,
  };
  return { title: titles[open], description: excerpt(city.history) || undefined };
}

// الرابط (رقم المدينة) بيتقرأ جوّا Suspense: الانتقال للصفحة بيبيّن الكتاب فاضي فوراً، وبعدها بيعبّى
export default function CityPage({ params }: PageProps<"/cities/[id]/[[...section]]">) {
  return (
    <Suspense fallback={<section className={styles.cityBook}><EmptyBook /></section>}>
      <City params={params} />
    </Suspense>
  );
}

async function City({ params }: Pick<PageProps<"/cities/[id]/[[...section]]">, "params">) {
  const { city, open } = await load(params);
  const href = (section: Section) => `/cities/${city.id}${section === "about" ? "" : `/${section}`}`;
  const sections: BookSection[] = [
    { key: "about", label: "عن المدينة", href: href("about"), content: <About city={city} /> },
    { key: "food", label: "أكلاتها", href: href("food"), content: <Food city={city} /> },
    { key: "heritage", label: "تراثها", href: href("heritage"), content: <Heritage city={city} /> },
    { key: "stories", label: "قصصها", href: href("stories"), content: <Stories city={city} /> },
  ];

  return (
    <>
      <section className={styles.cityBook}>
        <CityBook sections={sections} open={SECTIONS.indexOf(open)} />
      </section>
      <nav className={styles.ways} aria-label="مدن أخرى">
        <Link href="/cities" className={button("quiet")}>كل المدن</Link>
        {city.next && (
          <Link href={`/cities/${city.next.id}`} className={button()}>
            المدينة التالية: {city.next.name}
          </Link>
        )}
      </nav>
    </>
  );
}
