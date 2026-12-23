import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { Lines, RichText } from "@/components/ui/RichText";
import { VideoLink } from "@/components/ui/VideoLink";
import type { BookEntry, CityBook } from "@/lib/cities";
import { splitParagraphs } from "@/lib/text";
import styles from "./book.module.css";

// محتوى أقسام كتاب المدينة الأربعة. بيرتسم على السيرفر وبيتمرّر للكتاب.

function Print({ src, className = "", sizes }: { src: string; className?: string; sizes: string }) {
  return (
    <span className={`${styles.print} ${className}`}>
      <Image src={src} alt="" width={600} height={400} sizes={sizes} />
    </span>
  );
}

/** أكلات أو قطع تراث. الصورة المشتركة بين أكتر من قطعة بتبين مع أولها بس. */
function Entries({ entries }: { entries: BookEntry[] }) {
  const shown = new Set<string>();
  return entries.map((entry, i) => {
    const photo = entry.image && !shown.has(entry.image) ? entry.image : null;
    if (entry.image) shown.add(entry.image);
    return (
      <div key={i} className={`${styles.entry} ${photo ? "" : styles.plain}`}>
        {photo && <Print src={photo} sizes="260px" />}
        <div>
          <h3>{entry.title}</h3>
          <p>{entry.text}</p>
        </div>
      </div>
    );
  });
}

export function About({ city }: { city: CityBook }) {
  return (
    <>
      <div className={styles.cover}>
        <span className={styles.print}>
          <Image src={`/assets/home/city-${city.id}.webp`} alt="" width={1330} height={706} priority unoptimized />
        </span>
        <h1>{city.name}</h1>
        <p>{city.region}</p>
      </div>
      {city.history ? (
        <RichText value={splitParagraphs(city.history, 260)} />
      ) : (
        <p>
          لم نكتب عن هذه المدينة بعد. إن كنت من أهلها، <Link href="/share">شاركنا حكايتها</Link>.
        </p>
      )}
      {city.video && <VideoLink url={city.video.url} title={city.video.title} className={styles.video} />}
      {city.landmarks.length > 0 && (
        <>
          <h2>من معالمها</h2>
          {city.landmarks.map((landmark) => (
            <p key={landmark.slug}>
              <Link href={`/landmarks/${landmark.slug}`}>{landmark.name}</Link>
              <br />
              {landmark.summary}
            </p>
          ))}
        </>
      )}
    </>
  );
}

export function Food({ city }: { city: CityBook }) {
  return (
    <>
      <div className={styles.leadIn}>
        <h2>أكلات {city.name}</h2>
        <p>
          {city.food ? (
            city.food.intro
          ) : (
            <>
              لا توجد أكلات مسجلة لهذه المدينة بعد. <Link href="/share">أضف وصفة من بيتكم</Link>.
            </>
          )}
        </p>
      </div>
      {city.food && <Entries entries={city.food.entries} />}
    </>
  );
}

export function Heritage({ city }: { city: CityBook }) {
  if (!city.heritage.length) {
    return (
      <>
        <h2>تراث {city.name}</h2>
        <p>
          لا توجد عناصر تراثية مسجلة لهذه المدينة بعد. <Link href="/share">شاركنا ما تعرفه</Link>.
        </p>
      </>
    );
  }
  return city.heritage.map((group) => (
    <Fragment key={group.title}>
      <div className={styles.leadIn}>
        <h2>{group.title}</h2>
        <p>{group.intro}</p>
      </div>
      <Entries entries={group.entries} />
    </Fragment>
  ));
}

export function Stories({ city }: { city: CityBook }) {
  if (!city.stories.length) {
    return (
      <>
        <h2>قصص {city.name}</h2>
        <p>
          لا توجد قصص من هذه المدينة بعد. <Link href="/share">احكِ لنا أول قصة</Link>.
        </p>
      </>
    );
  }
  return city.stories.map((story, i) => (
    <div key={i} className={styles.tale}>
      {story.image && <Print src={story.image} sizes="600px" />}
      <h2>{story.title}</h2>
      <p>
        <Lines value={story.text} />
      </p>
    </div>
  ));
}
