"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./book.module.css";

export type BookSection = { key: string; label: string; href: string; content: ReactNode };

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const arrow = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// كتاب المدينة: كل قسم أعمدة بقياس الصفحة، والتقليب بيزيحها صفحتين (أو صفحة على الجوال).
// الأقسام بتنكتب على السيرفر، وهون بس التقليب.
export function CityBook({ sections, open }: { sections: BookSection[]; open: number }) {
  const win = useRef<HTMLDivElement>(null);
  const columns = useRef<(HTMLDivElement | null)[]>([]);
  const [section, setSection] = useState(open);
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(1);
  const [step, setStep] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [flip, setFlip] = useState<"forward" | "backward" | null>(null);
  const busy = useRef(false);

  // كم صفحة بياخد القسم، وقديش عرض الصفحة الوحدة
  const measure = useCallback((index: number) => {
    const element = columns.current[index];
    if (!element) return { width: 0, total: 1 };
    const saved = element.style.transform;
    element.style.transform = "none";
    const width = element.clientWidth;
    const gap = getComputedStyle(element).columnGap;
    const by = width + (gap.endsWith("%") ? (width * parseFloat(gap)) / 100 : parseFloat(gap) || 0);
    const total = Math.max(1, Math.ceil((element.scrollWidth - width) / by - 0.02) + 1);
    element.style.transform = saved;
    return { width: by, total };
  }, []);

  const relayout = useCallback(() => {
    const { width, total } = measure(section);
    setStep(width);
    setCount(total);
    setPage((current) => Math.min(current, total - 1));
  }, [measure, section]);

  // قياس الأعمدة لازم يصير بعد ما ينرسم القسم وقبل ما يبين للزائر
  useLayoutEffect(relayout, [relayout]); // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => {
    addEventListener("resize", relayout);
    document.fonts.ready.then(relayout);
    return () => removeEventListener("resize", relayout);
  }, [relayout]);

  async function go(to: number, at: number) {
    if (busy.current) return;
    busy.current = true;
    const forward = to > section || (to === section && at > page);
    setHidden(true);
    await wait(170);
    if (to !== section) history.replaceState(null, "", sections[to].href);
    setSection(to);
    setPage(at); // القياس بعد ما يبين القسم بيرجّعها لآخر صفحة فيه إذا زادت
    setFlip(forward ? "forward" : "backward");
    await wait(matchMedia("(width >= 861px) and (prefers-reduced-motion: no-preference)").matches ? 700 : 60);
    setFlip(null);
    setHidden(false);
    busy.current = false;
  }

  function turn(by: 1 | -1) {
    if (page + by < 0) return section > 0 && go(section - 1, 999);
    if (page + by >= count) return section < sections.length - 1 && go(section + 1, 0);
    go(section, page + by);
  }

  // السحب بالإصبع بيقلّب
  const start = useRef({ x: 0, y: 0 });

  return (
    <div className={styles.book}>
      <nav className={styles.marks} aria-label="أقسام المدينة">
        {sections.map(({ key, label, href }, i) => (
          <a
            key={key}
            href={href}
            aria-current={i === section ? "page" : undefined}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey) return;
              event.preventDefault();
              if (i !== section) go(i, 0);
            }}
          >
            {label}
          </a>
        ))}
      </nav>
      <span className={`${styles.sheet} ${styles.right}`} />
      <span className={`${styles.sheet} ${styles.left}`} />
      <span className={`${styles.sheet} ${styles.flip} ${flip ? styles[flip] : ""}`}>
        <i />
        <i />
      </span>

      <div
        ref={win}
        className={`${styles.win} ${hidden ? styles.off : ""}`}
        onTouchStart={(event) => (start.current = { x: event.touches[0].clientX, y: event.touches[0].clientY })}
        onTouchEnd={(event) => {
          const x = event.changedTouches[0].clientX - start.current.x;
          const y = event.changedTouches[0].clientY - start.current.y;
          if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) turn(x > 0 ? 1 : -1);
        }}
        // رابط بصفحة لسا ما بانت: بنقلّب لها لما توصله بلوحة المفاتيح
        onFocus={(event) => {
          const box = win.current!;
          box.scrollLeft = 0;
          const away = Math.round((box.getBoundingClientRect().right - event.target.getBoundingClientRect().right) / step - 0.25);
          if (away) setPage((current) => Math.min(count - 1, Math.max(0, current + away)));
        }}
      >
        {sections.map(({ key, content }, i) => (
          <div
            key={key}
            ref={(element) => {
              columns.current[i] = element;
            }}
            className={styles.sec}
            hidden={i !== section}
            style={i === section ? { transform: `translateX(${page * step}px)` } : undefined}
          >
            {content}
          </div>
        ))}
      </div>

      <div className={styles.turns}>
        <button type="button" className={`${styles.corner} ${styles.back}`} aria-label="الصفحة السابقة" disabled={section === 0 && page === 0} onClick={() => turn(-1)}>
          {arrow("M9 5l7 7-7 7")}
        </button>
        <span className={styles.count} aria-live="polite">
          {page + 1} من {count}
        </span>
        <button type="button" className={`${styles.corner} ${styles.next}`} aria-label="الصفحة التالية" disabled={section === sections.length - 1 && page === count - 1} onClick={() => turn(1)}>
          {arrow("M15 5l-7 7 7 7")}
        </button>
      </div>
    </div>
  );
}

/** الكتاب فاضي، بنفس مقاسه، لحد ما يوصل محتوى المدينة. */
export function EmptyBook() {
  return (
    <div className={styles.book}>
      <span className={`${styles.sheet} ${styles.right}`} />
      <span className={`${styles.sheet} ${styles.left}`} />
    </div>
  );
}
