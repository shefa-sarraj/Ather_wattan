import Image from "next/image";
import { youtubeId } from "@/lib/text";
import styles from "./video.module.css";

export function VideoLink({ url, title, className = "" }: { url: string | null; title: string; className?: string }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <a className={`${styles.video} ${className}`} href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener">
      <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" width={480} height={360} unoptimized />
      <span className={styles.label}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        {title} <small>(يفتح في يوتيوب)</small>
      </span>
    </a>
  );
}
