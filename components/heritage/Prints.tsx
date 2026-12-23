"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { button } from "@/components/ui/button";
import styles from "./scroll.module.css";

export type Print = { src: string; large: string; alt: string };

// صور المعلم مطبوعة على الورق. الضغط على صورة بيكبّرها فوق الصفحة.
export function Prints({ photos }: { photos: Print[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Print | null>(null);

  return (
    <>
      <div className={styles.prints}>
        {photos.map((photo) => (
          <a
            key={photo.src}
            href={photo.large}
            onClick={(event) => {
              event.preventDefault();
              setOpen(photo);
              dialog.current?.showModal();
            }}
          >
            <Image src={photo.src} alt={photo.alt} width={660} height={550} sizes="(width <= 860px) 45vw, 330px" />
          </a>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        {open && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- النسخة الكبيرة جاهزة من رابط الصورة */}
            <img src={open.large} alt={open.alt} />
            <div>
              <span>{open.alt}</span>
              <button type="button" className={button("primary", "small")} onClick={() => dialog.current?.close()}>
                إغلاق
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
