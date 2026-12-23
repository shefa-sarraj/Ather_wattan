"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { prefersCalm, useOnSight } from "@/components/heritage/useOnSight";
import styles from "./offer.module.css";

const cloths = [
  { title: "توثيق التراث", line: "أكلات المدن وأزياؤها وحرفها.", photo: "tatreez", alt: "قطعة قماش مطرّزة" },
  { title: "حفظ الذاكرة", line: "نربط الأجيال الجديدة بتراث بلدهم.", photo: "dabka", alt: "امرأة بثوب مطرّز تصفّق، وخلفها عازف عود ورجال ونساء يحتفلون" },
  { title: "مصادر معتمدة", line: "كتب ودراسات ومقابلات مع كبار السن.", photo: "man", alt: "رجل مسنّ بالكوفية بين أشجار الزيتون" },
];

// القماشة بتتمايل شوي لما يمرّ عليها الماوس
const sway = (event: React.MouseEvent<HTMLElement>) => {
  if (prefersCalm()) return;
  event.currentTarget.animate(
    [{ transform: "none" }, { transform: "rotate(1.8deg)" }, { transform: "rotate(-1.1deg)" }, { transform: "none" }],
    { duration: 1100, easing: "ease-in-out" },
  );
};

function Cloth({ title, line, photo, alt }: (typeof cloths)[number]) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useOnSight(ref, "0px 0px -12% 0px", useCallback(() => setSeen(true), []));
  return (
    <article ref={ref} className={`${styles.cloth} ${seen ? styles.seen : ""}`} onMouseEnter={sway}>
      <i className={styles.rod} />
      <h3>{title}</h3>
      <p>{line}</p>
      <div className={styles.win}>
        <Image src={`/assets/home/${photo}.webp`} alt={alt} fill sizes="(width <= 860px) 90vw, 22vw" />
      </div>
    </article>
  );
}

export function Offer() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useOnSight(ref, "0px 0px -25% 0px", useCallback(() => setInView(true), []));

  return (
    <section ref={ref} id="offer" className={`${styles.offer} snap-start`}>
      <div className={`${styles.cloths} ${inView ? styles.in : ""}`}>
        <div className={styles.intro}>
          <h2>ماذا نقدم؟</h2>
          <p className={styles.lead}>نجمع التراث الفلسطيني ونحميه، ليكون مرجعًا رقميًا لكل فلسطيني.</p>
          <small>صور المعلّقات توضيحية.</small>
        </div>
        {cloths.map((cloth) => (
          <Cloth key={cloth.photo} {...cloth} />
        ))}
      </div>
    </section>
  );
}
