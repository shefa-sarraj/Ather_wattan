"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { prefersCalm, useOnSight } from "@/components/heritage/useOnSight";
import { button } from "@/components/ui/button";
import styles from "./wall.module.css";

function Frame({ photo, alt, position }: { photo: string; alt: string; position?: string }) {
  return (
    <div className={styles.frame}>
      <Image src={`/assets/home/${photo}.webp`} alt={alt} fill sizes="(width <= 860px) 45vw, 20vw" style={{ objectPosition: position }} />
    </div>
  );
}

// البرواز الكبير مايل، وبيتعدّل لما يوصله الزائر
export function ShareWall() {
  const ref = useRef<HTMLElement>(null);
  const [wait, setWait] = useState(false);
  useEffect(() => {
    if (!prefersCalm()) setWait(true); // eslint-disable-line react-hooks/set-state-in-effect -- الميلان بيبلّش بعد التحميل بس
  }, []);
  useOnSight(ref, "0px 0px -45% 0px", useCallback(() => setWait(false), []));

  return (
    <section ref={ref} id="share" aria-label="شارك حكايتك" className={`${styles.wall} ${wait ? styles.wait : ""} snap-start`}>
      <div className={`${styles.col} ${styles.a}`}>
        <Frame photo="man" alt="رجل مسنّ بالكوفية بين أشجار الزيتون" position="60% 40%" />
        <Frame photo="tatreez" alt="تطريز ملوّن على قماش كتان" />
      </div>
      <div className={`${styles.frame} ${styles.big}`}>
        <h2>هنا مكان حكايتك</h2>
        <p>صورة عتيقة، قطعة تطريز، أو حكاية روتها جدتك.</p>
        <Link href="/share" className={button()}>شاركنا حكايتك</Link>
      </div>
      <div className={`${styles.col} ${styles.b}`}>
        <Frame photo="oud" alt="عود وناي ودربكة على بساط منسوج" />
        <Frame photo="craft" alt="حرفي ينحت خشب الزيتون في مشغله" />
      </div>
      <small className={styles.note}>الصور توضيحية.</small>
    </section>
  );
}
