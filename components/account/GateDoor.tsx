import Image from "next/image";
import styles from "./account.module.css";

// باب صفحتي الدخول والتسجيل: قوس حجري وباب خشب مسكّر، ووراه صورة بتبيّن لما ينفتح.
// الأسماء (data-part) للأنيميشن اللي بيفتحه بعد الدخول.
export function GateDoor() {
  return (
    <div className={styles.gate} data-part="gate" aria-hidden="true">
      <span className={styles.key} data-part="key" />
      <div className={styles.door} data-part="door">
        <Image src="/assets/home/hero.webp" alt="" width={1431} height={1140} sizes="400px" />
        <span className={styles.light} data-part="light" />
        <span className={`${styles.leaf} ${styles.r}`} data-part="right" />
        <span className={`${styles.leaf} ${styles.l}`} data-part="left" />
      </div>
    </div>
  );
}
