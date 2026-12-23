"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { prefersCalm } from "@/components/heritage/useOnSight";
import type { CitySummary } from "@/lib/cities";
import { normalizeArabic } from "@/lib/search";
import styles from "./gate.module.css";

const KEYS = [1, 3, 2, 4, 2, 1, 4, 3]; // أشكال المفاتيح بالتناوب
const photo = (id: number) => `/assets/home/city-${id}.webp`;
const rest = (ms: number) => new Promise((done) => setTimeout(done, prefersCalm() ? 0 : ms));

// المرور على مفتاح بيسكّر البوابة وبيفتحها على مدينته، والضغط عليه بيدخلها.
// البحث بيطفّي باقي المفاتيح وبيفتح على أول مدينة بتطابق، ومحفوظ بالرابط.
export function CityGate({ cities }: { cities: CitySummary[] }) {
  const first = cities.find((city) => city.id === 1) ?? cities[0];
  const [chosen, setChosen] = useState(first.id); // المفتاح المختار
  const [shown, setShown] = useState(first); // المدينة اللي البوابة فاتحة عليها
  const [shut, setShut] = useState(false);
  const [query, setQuery] = useState("");
  const wanted = useRef(first.id);
  const busy = useRef(false);

  const matches = (city: CitySummary) => normalizeArabic(`${city.name} ${city.region}`).includes(normalizeArabic(query));
  const hits = cities.filter(matches);

  async function show(id: number) {
    if (wanted.current === id) return;
    wanted.current = id;
    setChosen(id);
    if (busy.current) return; // البوابة بتتحرك، ورح تفتح على آخر مدينة انختارت
    busy.current = true;
    await rest(110);
    let target: number;
    do {
      target = wanted.current;
      const picture = new window.Image();
      picture.src = photo(target);
      setShut(true);
      await Promise.all([picture.decode().catch(() => {}), rest(400)]);
      if (target !== wanted.current) continue;
      setShown(cities.find((city) => city.id === target)!);
      setShut(false);
      await rest(520);
    } while (target !== wanted.current);
    busy.current = false;
  }

  function search(value: string) {
    setQuery(value);
    const text = value.trim();
    history.replaceState(null, "", location.pathname + (text ? `?${new URLSearchParams({ q: text })}` : ""));
    const normal = normalizeArabic(value);
    const hit = cities.find((city) => normalizeArabic(`${city.name} ${city.region}`).includes(normal));
    if (normal && hit) show(hit.id);
  }

  // البحث المحفوظ بالرابط بيرجع لما ترجعي للصفحة
  useEffect(() => {
    const saved = new URLSearchParams(location.search).get("q");
    if (saved) search(saved); // eslint-disable-line react-hooks/set-state-in-effect -- بنقرا الرابط بعد التحميل بس
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.page}>
      <section className={`${styles.seen} ${shut ? styles.shut : ""}`}>
        <div className={styles.over}>
          <h1>مدن فلسطين</h1>
          <div className={styles.name} aria-live="polite">
            <strong>{shown.name}</strong>
            <span>{shown.region}</span>
          </div>
          <div className={styles.find}>
            <label htmlFor="city-search" className="sr-only">ابحث عن مدينة</label>
            <input
              id="city-search"
              type="search"
              name="q"
              autoComplete="off"
              placeholder="ابحث عن مدينة…"
              value={query}
              onChange={(event) => search(event.target.value)}
            />
          </div>
        </div>
        <div className={styles.gate}>
          <div className={styles.hole}>
            <Image key={shown.id} src={photo(shown.id)} alt="" width={1330} height={706} priority unoptimized />
            <i className={`${styles.leaf} ${styles.right}`} />
            <i className={`${styles.leaf} ${styles.left}`} />
          </div>
        </div>
      </section>

      {!hits.length && (
        <p className={styles.none} role="status">لا توجد مدينة بهذا الاسم. جرّب كتابة أول حروف منه.</p>
      )}

      <ul className={styles.board}>
        {cities.map((city, index) => (
          <li key={city.id} className={matches(city) ? "" : styles.off}>
            <Link
              href={`/cities/${city.id}`}
              className={city.id === chosen ? styles.on : ""}
              onMouseEnter={() => matchMedia("(hover: hover)").matches && show(city.id)}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && show(city.id)}
            >
              <i className={styles.key} style={{ backgroundImage: `url(/assets/cities/key-${KEYS[index % 8]}.webp)` }} />
              <b>{city.name}</b>
            </Link>
          </li>
        ))}
      </ul>
      <small className={styles.note}>الصور توضيحية.</small>
    </div>
  );
}
