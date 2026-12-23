"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { prefersCalm, useOnSight } from "@/components/heritage/useOnSight";
import { button } from "@/components/ui/button";
import type { CitySummary } from "@/lib/cities";
import styles from "./album.module.css";

const photo = (id: number) => `/assets/home/city-${id}.webp`;
const preload = (id: number) => {
  const image = new window.Image();
  image.src = photo(id);
  return image.decode().catch(() => {});
};

const arrow = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

function TextLeaf({ city, onStep }: { city: CitySummary; onStep?: (step: 1 | -1) => void }) {
  return (
    <div className={`${styles.leaf} ${styles.text}`} aria-live={onStep ? "polite" : undefined}>
      <b>{city.name}</b>
      <p>{city.region}</p>
      <div className={styles.acts}>
        <Link href={`/cities/${city.id}`} className={button()}>ادخل المدينة</Link>
        <button type="button" className={`${button("quiet")} ${styles.step}`} aria-label="المدينة السابقة" onClick={() => onStep?.(-1)}>
          {arrow("M9 5l7 7-7 7")}
        </button>
        <button type="button" className={`${button("quiet")} ${styles.step}`} aria-label="المدينة التالية" onClick={() => onStep?.(1)}>
          {arrow("M15 5l-7 7 7 7")}
        </button>
      </div>
    </div>
  );
}

function PictureLeaf({ id, onClick }: { id: number; onClick?: () => void }) {
  return (
    <div className={`${styles.leaf} ${styles.picture}`} onClick={onClick}>
      <div className={styles.photo}>
        <Image src={photo(id)} alt="" width={1330} height={706} unoptimized />
        <i /><i /><i /><i />
      </div>
    </div>
  );
}

type Sheet = { step: 1 | -1; from: number; to: number };

// كتاب المدن: على اللابتوب الورقة بتنقلب، وعلى الجوال المدينة بتتبدّل بس. بيفتح على القدس.
export function CityAlbum({ cities }: { cities: CitySummary[] }) {
  const first = Math.max(0, cities.findIndex((city) => city.id === 1));
  const [text, setText] = useState(first);
  const [picture, setPicture] = useState(first);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const at = useRef(first);
  const busy = useRef(false);
  const book = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wrap = useCallback((index: number) => (index + cities.length) % cities.length, [cities]);

  const loadNeighbours = useCallback(
    () => [1, -1].forEach((step) => preload(cities[wrap(at.current + step)].id)),
    [cities, wrap],
  );
  useOnSight(book, "0px", loadNeighbours);

  async function turn(step: 1 | -1) {
    if (busy.current) return;
    busy.current = true;
    const from = at.current;
    const to = wrap(from + step);
    await preload(cities[to].id);
    at.current = to;
    if (innerWidth > 860 && !prefersCalm()) {
      // تحت الورقة: الوجه الجديد جاهز من جهة، والقديم بيضل من الجهة التانية لحد ما تنزل الورقة
      if (step > 0) setPicture(to);
      else setText(to);
      setSheet({ step, from, to });
    } else {
      setText(to);
      setPicture(to);
      loadNeighbours();
      busy.current = false;
    }
  }

  // حركة الورقة نفسها، بعد ما تنرسم
  useEffect(() => {
    const element = sheetRef.current;
    if (!sheet || !element) return;
    const timing = { duration: 900, easing: "ease-in-out" };
    [...element.children].forEach((side) =>
      side.animate([{ filter: "brightness(1)" }, { filter: "brightness(.72)", offset: 0.5 }, { filter: "brightness(1)" }], timing),
    );
    const flip = element.animate([{ transform: "rotateY(0)" }, { transform: `rotateY(${sheet.step > 0 ? 180 : -180}deg)` }], {
      duration: 900,
      easing: "cubic-bezier(.45, .05, .35, 1)",
      fill: "forwards",
    });
    flip.finished
      .catch(() => {})
      .then(() => {
        setText(sheet.to);
        setPicture(sheet.to);
        setSheet(null);
        loadNeighbours();
        busy.current = false;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- الحركة بتشتغل مرة لكل ورقة
  }, [sheet]);

  return (
    <section id="cities" aria-label="مدن فلسطين" className={`${styles.album} snap-start`}>
      <h2>كل مدينة تحمل وطنًا.. اختر رحلتك</h2>
      <div ref={book} className={styles.book}>
        <TextLeaf city={cities[text]} onStep={turn} />
        <PictureLeaf id={cities[picture].id} onClick={() => turn(1)} />
        {sheet && (
          <div ref={sheetRef} className={`${styles.sheet} ${sheet.step > 0 ? styles.next : styles.prev}`} inert>
            {sheet.step > 0 ? (
              <>
                <PictureLeaf id={cities[sheet.from].id} />
                <TextLeaf city={cities[sheet.to]} />
              </>
            ) : (
              <>
                <TextLeaf city={cities[sheet.from]} />
                <PictureLeaf id={cities[sheet.to].id} />
              </>
            )}
          </div>
        )}
      </div>
      <small className={styles.note}>الصور توضيحية.</small>
    </section>
  );
}
