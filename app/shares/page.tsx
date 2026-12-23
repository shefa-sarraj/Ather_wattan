import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/heritage/board.module.css";
import { button } from "@/components/ui/button";
import { Lines } from "@/components/ui/RichText";
import { getApprovedShares, type Share } from "@/lib/shares";

export const metadata: Metadata = {
  title: "مشاركات الناس",
  description: "حكايات ووصفات وصور شاركها زوار أثر وطن.",
};

const day = (date: Date) => date.toISOString().slice(0, 10);
const shown = (date: Date) => day(date).split("-").reverse().join("/");

export default async function SharesPage() {
  const shares = await getApprovedShares();

  return (
    <>
      <header className={styles.top}>
        <h1>مشاركات الناس</h1>
        <p>حكايات ووصفات وصور من بيوت أصحابها.</p>
        {shares.length > 0 && <Link href="/share" className={button()}>أضف مشاركتك</Link>}
      </header>
      <section className={styles.board}>
        <div>
          {shares.map((share) => <Note key={share.id} share={share} />)}
          {shares.length === 0 && (
            <div className={`${styles.note} ${styles.empty}`}>
              <h2>لم تُنشر أي مشاركة بعد</h2>
              <p>اكتب وصفة أو حكاية من بيتكم، وتكون أول رسالة على هذا اللوح.</p>
              <Link href="/share" className={button()}>شارك تراثك</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// رسالة وحدة على اللوح
function Note({ share }: { share: Share }) {
  return (
    <article className={styles.note}>
      {share.image && <Image src={share.image} alt={`${share.kind} من ${share.city}`} width={660} height={500} sizes="330px" />}
      <h2>{share.kind} من {share.city}</h2>
      {share.content && <p><Lines value={share.content} /></p>}
      <small>{share.author}، <time dateTime={day(share.createdAt)}>{shown(share.createdAt)}</time></small>
    </article>
  );
}
