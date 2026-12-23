import { DateTag } from "@/components/ui/DateTag";
import type { MyShare } from "@/lib/shares";
import styles from "./share.module.css";

const STATUS = { pending: "قيد المراجعة", approved: "منشورة", rejected: "لم تُقبل" };

// «مشاركاتي»: كل مشاركات الزائر وحالتها عند الإدارة
export function MyShares({ shares }: { shares: MyShare[] }) {
  if (!shares.length) return null;
  return (
    <section className={styles.mine}>
      <h2>مشاركاتي</h2>
      <ul>
        {shares.map((share) => (
          <li key={share.id}>
            <strong>{share.kind} من {share.city}</strong>
            <span>
              <DateTag date={share.createdAt} />،{" "}
              <b className={styles[share.status]}>{STATUS[share.status]}</b>
              {share.note && `: ${share.note}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
