"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Spot } from "@/lib/oldMap";
import { normalizeArabic } from "@/lib/search";
import styles from "./table.module.css";

export type TableItem = {
  slug: string;
  name: string;
  place: string;
  kind: string;
  summary: string;
  model: string | null;
  /** المعلم اللي بيحمل دبوس مدينته (معالم المدينة الوحدة على دبوس واحد) */
  pin: string;
  box: Spot["box"];
  tie: Spot["tie"];
};

// الطاولة: المجسّمات على الورقة، ودبوس لكل مدينة، وخيط من الدبوس للمجسّم.
// المرور على مجسّم بيبيّن وصفه بدل اسم مدينته. البحث بيخفّف الباقي، ومحفوظ بالرابط.
export function LandmarkTable({ items, map }: { items: TableItem[]; map: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [pins, setPins] = useState<Record<string, [number, number]>>({});
  const [lines, setLines] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const matches = (item: TableItem) => normalizeArabic(`${item.name} ${item.place} ${item.kind}`).includes(normalizeArabic(query));
  const hits = items.filter(matches).length;

  // الخيط من دبوس المدينة للمجسّم
  const draw = useCallback(() => {
    const element = sheet.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const at: Record<string, [number, number]> = {};
    element.querySelectorAll<SVGCircleElement>("[data-pt]").forEach((point) => {
      const r = point.getBoundingClientRect();
      at[point.dataset.pt!] = [r.x + r.width / 2 - box.x, r.y + r.height / 2 - box.y];
    });
    const paths: Record<string, string> = {};
    for (const { slug, pin, tie } of items) {
      const item = element.querySelector<HTMLElement>(`[data-id="${slug}"]`);
      if (!item || !at[pin]) continue;
      const [x, y] = at[pin];
      const image = item.querySelector("img");
      const place = item.querySelector("i")!;
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = item;
      const room = item.querySelector<HTMLElement>("[data-model]")!.offsetHeight;
      const ratio = image ? image.naturalWidth / (image.naturalHeight || 1) : 0;
      const imageWidth = ratio ? Math.min(width, room * ratio) : width * 0.9;
      const imageHeight = ratio ? Math.min(room, width / ratio) : room;
      const middle = left + width / 2;
      const end = {
        r: [middle + imageWidth * 0.46, top + height * (image ? (slug === "omari-mosque" ? 0.3 : 0.42) : 0.6)],
        l: [middle - imageWidth * 0.47, top + room * 0.72],
        b: [middle, top + place.offsetTop + place.offsetHeight * 0.55],
        t: [middle, top + room - imageHeight + 8],
      }[tie];
      let bend = [(x + end[0]) / 2, (y + end[1]) / 2 + 14];
      if (tie === "t") bend = [x + (end[0] - x) * 0.6, y - box.height * 0.03];
      if (slug === "nativity-church") bend = [box.width * 0.47, box.height * 0.69]; // بينزل أول وبعدين بيمرق تحت صف القدس
      paths[slug] = `M${x} ${y}Q${bend} ${end}`;
    }
    setPins(at);
    setLines(paths);
  }, [items]);

  useEffect(() => {
    const observer = new ResizeObserver(draw);
    observer.observe(sheet.current!);
    document.fonts.ready.then(draw);
    return () => observer.disconnect();
  }, [draw]);

  // البحث المحفوظ بالرابط
  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get("q") ?? ""); // eslint-disable-line react-hooks/set-state-in-effect -- بنقرا الرابط بعد التحميل بس
  }, []);

  function search(value: string) {
    setQuery(value);
    const text = value.trim();
    history.replaceState(null, "", location.pathname + (text ? `?${new URLSearchParams({ q: text })}` : ""));
  }

  const activePin = items.find((item) => item.slug === active)?.pin;

  return (
    <div className={styles.page}>
      <div className={styles.ttl}>
        <div>
          <h1>معالم فلسطين</h1>
          <p>مساجد وكنائس وقلاع وبلدات قديمة، كل واحد منها شاهد على زمن.</p>
        </div>
        <div>
          <label htmlFor="landmark-search" className="sr-only">ابحث عن معلم أو مدينة</label>
          <input
            id="landmark-search"
            type="search"
            name="q"
            autoComplete="off"
            placeholder="معلم، مدينة، أو نوع…"
            value={query}
            onChange={(event) => search(event.target.value)}
          />
          {!hits && <p className={styles.none} role="status">لا يوجد معلم مطابق.</p>}
        </div>
      </div>

      <section className={styles.table} aria-label="خريطة المعالم">
        <div ref={sheet} className={styles.sheet}>
          {map}
          <svg className={styles.threads} aria-hidden="true">
            {items.map((item) =>
              lines[item.slug] ? (
                <path
                  key={item.slug}
                  d={lines[item.slug]}
                  className={item.slug === active ? styles.on : ""}
                  style={{ opacity: matches(item) ? undefined : 0.15 }}
                />
              ) : null,
            )}
          </svg>
          <ul>
            {items.map((item) => {
              const on = item.slug === active;
              return (
                <li
                  key={item.slug}
                  data-id={item.slug}
                  className={`${on ? styles.on : ""} ${matches(item) ? "" : styles.off} ${item.slug === "nativity-church" ? styles.wide : ""}`}
                  style={{ "--x": `${item.box[0]}%`, "--y": `${item.box[1]}%`, "--w": `${item.box[2]}%`, "--h": `${item.box[3]}%` } as React.CSSProperties}
                  onMouseEnter={() => setActive(item.slug)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(item.slug)}
                  onBlur={() => setActive(null)}
                >
                  <Link href={`/landmarks/${item.slug}`}>
                    <span data-model className={`${styles.model} ${item.model ? "" : styles.no}`}>
                      {item.model ? (
                        <Image src={item.model} alt="" fill sizes="(width <= 860px) 45vw, 20vw" onLoad={draw} />
                      ) : (
                        "المجسّم قيد الإضافة"
                      )}
                    </span>
                    <b>{item.name}</b>
                    <i>{on ? item.summary : item.place}</i>
                  </Link>
                </li>
              );
            })}
          </ul>
          {Object.entries(pins).map(([id, [x, y]]) => (
            <span key={id} className={`${styles.pin} ${id === activePin ? styles.on : ""}`} style={{ left: x, top: y }} />
          ))}
        </div>
      </section>
      <div className={styles.gap} />
    </div>
  );
}
