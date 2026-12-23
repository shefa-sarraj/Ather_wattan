"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { button } from "@/components/ui/button";
import styles from "./doors.module.css";

const doors = [
  { name: "التطريز", href: "/cities/1?s=heritage", photo: "tatreez", alt: "تطريز ملوّن على قماش كتان" },
  { name: "الحرف", href: "/cities/4?s=heritage", photo: "craft", alt: "حرفي ينحت خشب الزيتون في مشغله" },
  { name: "الزي", href: "/cities/1?s=heritage", photo: "dress", alt: "أثواب فلسطينية مطرزة معروضة في قاعة" },
  { name: "المطبخ", href: "/cities/1?s=food", photo: "food", alt: "كعك بالسمسم أمام فرن حجري" },
  { name: "الدبكة", href: "/cities/1?s=heritage", photo: "dabka", alt: "نساء بالثوب المطرز يصفقن في ساحة حجرية" },
  { name: "الموسيقى", href: "/cities/1?s=heritage", photo: "oud", alt: "عود وناي ودربكة على بساط منسوج" },
];

// الباب بيفتح مع الماوس أو التاب، وعلى الجوال لما يوصل لنص الشاشة
export function Doors() {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const links = [...grid.current!.querySelectorAll("a")];
    const touch = matchMedia("(hover: none), (width <= 860px)");
    const open = (door: Element, on: boolean) => door.classList.toggle(styles.open, on);
    const atMiddle = new IntersectionObserver(
      (entries) => entries.forEach((entry) => touch.matches && open(entry.target, entry.isIntersecting)),
      { rootMargin: "-22% 0px -22% 0px", threshold: 0.5 },
    );
    const cleanups = links.map((door) => {
      const enter = () => open(door, true);
      const leave = () => touch.matches || open(door, false);
      door.addEventListener("mouseenter", enter);
      door.addEventListener("focus", enter);
      door.addEventListener("mouseleave", leave);
      door.addEventListener("blur", leave);
      atMiddle.observe(door);
      return () => {
        door.removeEventListener("mouseenter", enter);
        door.removeEventListener("focus", enter);
        door.removeEventListener("mouseleave", leave);
        door.removeEventListener("blur", leave);
      };
    });
    return () => {
      atMiddle.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return (
    <section id="doors" className={`${styles.doors} snap-start`}>
      <div className={styles.hd}>
        <h2>أبواب التراث الفلسطيني</h2>
        <small>الصور توضيحية.</small>
      </div>
      <div ref={grid} className={styles.six}>
        {doors.map(({ name, href, photo, alt }) => (
          <Link key={name} href={href}>
            <span className={styles.gate}>
              <span className={styles.hole}>
                <Image src={`/assets/home/${photo}.webp`} alt={alt} fill sizes="(width <= 860px) 40vw, 12vw" />
                <i className={styles.leaf} />
                <i className={styles.leaf} />
              </span>
            </span>
            <h3>
              <span className={`${button("primary", "wide")} ${styles.label}`}>{name}</span>
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
