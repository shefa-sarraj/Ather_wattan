import Image from "next/image";
import Link from "next/link";
import { button } from "@/components/ui/button";
import styles from "./hero.module.css";

// أول ما بيشوفه الزائر: الصورة بتقرّب، والعنوان بيطلع سطر سطر، وبعده الكلام والأزرار
export function Hero() {
  return (
    <section className={`${styles.hero} snap-start`}>
      <div className={styles.photo}>
        <Image
          src="/assets/home/hero.webp"
          alt="امرأة فلسطينية بثوب مطرّز تحمل جرّة فخار فيها أغصان زيتون"
          fill
          priority
          sizes="(width <= 860px) 100vw, 74vw"
        />
      </div>
      <div className={styles.shade} />
      <div className={styles.words}>
        <h1 className={styles.title}>
          <span><i>تراثنا</i></span> <span><i>حكاية وطن</i></span>
        </h1>
        <p className={styles.sub}>فلنحفظها للأجيال</p>
        <p className={styles.lead}>
          منصة وطنية رقمية توثّق الذاكرة الفلسطينية، من غرزة التطريز إلى حكايا البيوت العتيقة وعبير بيارات البرتقال. نحمي هويتنا لنورثها حيّة.
        </p>
        <div className={styles.acts}>
          <Link href="/cities" className={button("light")}>اكتشف المدن</Link>
          <a href="#doors" className={button("lightQuiet")}>تصفّح أبواب التراث</a>
        </div>
      </div>
      <small className={styles.credit}>صورة توضيحية</small>
    </section>
  );
}
