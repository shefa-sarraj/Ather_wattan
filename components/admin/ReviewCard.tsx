import Image from "next/image";
import { button } from "@/components/ui/button";
import { DateTag } from "@/components/ui/DateTag";
import { Lines } from "@/components/ui/RichText";
import type { ShareForReview, ShareStatus } from "@/lib/shares";
import styles from "./admin.module.css";

type Props = { share: ShareForReview; status: ShareStatus; send: (form: FormData) => void; pending: boolean };

// مشاركة وحدة على اللوح، وتحتها القرار: نشر، أو رفض مع سبب بيوصل لصاحبها
export function ReviewCard({ share, status, send, pending }: Props) {
  const noteId = `note-${share.id}`;
  return (
    <article className={styles.card}>
      <h2>{share.kind} من {share.city}</h2>
      <p className={styles.by}>أرسلها <bdi>{share.author}</bdi> في <DateTag date={share.createdAt} /></p>
      {share.content && <p className={styles.text}><Lines value={share.content} /></p>}
      {share.image && <Image src={share.image} alt="الصورة المرفقة" width={720} height={540} sizes="360px" />}
      {share.note && <p className={styles.reason}>سبب الرفض: {share.note}</p>}

      <form action={send} className={styles.decide} aria-busy={pending || undefined}>
        <input type="hidden" name="id" value={share.id} />
        {status !== "approved" && (
          <button type="submit" name="decision" value="approved" className={button()} disabled={pending}>
            نشر المشاركة
          </button>
        )}
        {status !== "rejected" && (
          <>
            <div>
              <label htmlFor={noteId}>سبب الرفض (يظهر لصاحب المشاركة)</label>
              <input id={noteId} name="note" maxLength={255} autoComplete="off" />
            </div>
            <button type="submit" name="decision" value="rejected" className={button("quiet")} disabled={pending}>
              رفض المشاركة
            </button>
          </>
        )}
      </form>
    </article>
  );
}
