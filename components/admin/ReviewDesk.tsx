"use client";

import Link from "next/link";
import { useActionState } from "react";
import board from "@/components/heritage/board.module.css";
import { Notice } from "@/components/ui/Notice";
import { review, type ReviewState } from "@/lib/actions/review";
import type { ShareForReview, ShareStatus } from "@/lib/shares";
import styles from "./admin.module.css";
import { ReviewCard } from "./ReviewCard";

const TABS: Record<ShareStatus, string> = { pending: "بانتظار المراجعة", approved: "منشورة", rejected: "مرفوضة" };

type Props = { status: ShareStatus; counts: Record<ShareStatus, number>; shares: ShareForReview[] };

// مكتب المراجعة: تبويب لكل حالة مع عددها، والمشاركات على اللوح. قرار وحدة بيطلع رسالته فوق.
export function ReviewDesk({ status, counts, shares }: Props) {
  const [state, send, pending] = useActionState(review, {} satisfies ReviewState);

  return (
    <div className={styles.desk}>
      <header className={board.top}>
        <h1>مراجعة المشاركات</h1>
        <nav className={styles.tabs} aria-label="حالة المشاركات">
          {(Object.keys(TABS) as ShareStatus[]).map((key) => (
            <Link key={key} href={`/admin?status=${key}`} aria-current={key === status ? "page" : undefined}>
              {TABS[key]} ({counts[key]})
            </Link>
          ))}
        </nav>
      </header>
      {state.message && <Notice error={state.error} className={styles.notice}>{state.message}</Notice>}
      <section className={board.board} aria-label={TABS[status]}>
        <div className={styles.list}>
          {shares.map((share) => (
            <ReviewCard key={share.id} share={share} status={status} send={send} pending={pending} />
          ))}
          {shares.length === 0 && (
            <div className={`${board.note} ${board.empty}`}>
              <p>لا توجد مشاركات هنا.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
