import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Prints } from "@/components/heritage/Prints";
import styles from "@/components/heritage/scroll.module.css";
import { button } from "@/components/ui/button";
import { RichText } from "@/components/ui/RichText";
import { VideoLink } from "@/components/ui/VideoLink";
import { getLandmark, getLandmarks } from "@/lib/landmarks";

export async function generateStaticParams() {
  return (await getLandmarks()).map(({ slug }) => ({ slug }));
}

async function load(params: PageProps<"/landmarks/[slug]">["params"]) {
  const landmark = await getLandmark((await params).slug);
  if (!landmark) notFound();
  return landmark;
}

export async function generateMetadata({ params }: PageProps<"/landmarks/[slug]">): Promise<Metadata> {
  const landmark = await getLandmark((await params).slug);
  return landmark ? { title: landmark.name, description: landmark.summary } : { title: "المعلم غير موجود" };
}

// الرابط بيتقرأ جوّا Suspense: الانتقال للصفحة بيبيّن العصايتين فوراً، وبعدها بتنفتح المخطوطة
export default function LandmarkPage({ params }: PageProps<"/landmarks/[slug]">) {
  return (
    <Suspense
      fallback={
        <section className={styles.scroll}>
          <div className={styles.rod} />
          <div className={styles.rod} />
        </section>
      }
    >
      <Landmark params={params} />
    </Suspense>
  );
}

async function Landmark({ params }: Pick<PageProps<"/landmarks/[slug]">, "params">) {
  const landmark = await load(params);
  // أول ## بيفصل المقدمة (قبل الصور) عن باقي النص
  const cut = landmark.body.indexOf("##");
  const [intro, rest] = cut === -1 ? [landmark.body, ""] : [landmark.body.slice(0, cut), landmark.body.slice(cut)];
  const photos = landmark.photos.map(({ src, alt }) => ({
    src,
    alt,
    large: getImageProps({ src, alt, width: 1600, height: 1067 }).props.src,
  }));

  return (
    <>
      <section className={styles.scroll}>
        <div className={styles.rod} />
        <div className={styles.unroll}>
          <div className={styles.parchment}>
            <article>
              {landmark.model && (
                <Image className={styles.model} {...landmark.model} alt={`مجسّم ${landmark.name}`} priority unoptimized />
              )}
              <h1>{landmark.name}</h1>
              <p className={styles.sum}>{landmark.summary}</p>
              <RichText value={intro} />
              {photos.length > 0 && <Prints photos={photos} />}
              {rest && <RichText value={rest} />}
              <p className={styles.where}>
                {landmark.kind} في{" "}
                {landmark.cityId ? <Link href={`/cities/${landmark.cityId}`}>{landmark.place}</Link> : landmark.place}
              </p>
              <VideoLink url={landmark.videoUrl} title={`شاهد ${landmark.place}`} className={styles.video} />
            </article>
          </div>
        </div>
        <div className={styles.rod} />
      </section>
      <section className={styles.more}>
        <h2>معالم أخرى</h2>
        <ul>
          {landmark.others.map((other) => (
            <li key={other.slug}>
              <Link href={`/landmarks/${other.slug}`}>
                <Image {...other.model} alt="" unoptimized />
                <b>{other.name}</b>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/landmarks" className={button()}>رجوع للخريطة</Link>
      </section>
    </>
  );
}
