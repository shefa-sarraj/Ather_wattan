import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import styles from "@/components/heritage/board.module.css";
import { MyShares } from "@/components/share/MyShares";
import { ShareForm } from "@/components/share/ShareForm";
import { getCityNames } from "@/lib/cities";
import { getUser } from "@/lib/session";
import { getMyShares, SHARE_KINDS } from "@/lib/shares";

export const metadata: Metadata = {
  title: "شارك تراثك",
  description: "شارك حكاية أو وصفة أو صورة من تراث مدينتك.",
};

export default function SharePage() {
  return (
    <>
      <header className={styles.top}>
        <h1>شارك تراثك</h1>
        <p>حكاية أو وصفة أو صورة من بيتكم. منقرأها قبل ما تنشر.</p>
      </header>
      <Suspense>
        <Desk />
      </Suspense>
    </>
  );
}

// الفورم ومشاركات الزائر: بس للي داخل (proxy.ts بيرجّع الباقي عالدخول قبل ما توصل الصفحة)
async function Desk() {
  const user = await getUser();
  if (!user) redirect("/login?next=/share");
  const [cities, mine] = await Promise.all([getCityNames(), getMyShares(user.id)]);
  return (
    <>
      <ShareForm kinds={SHARE_KINDS} cities={cities} />
      <MyShares shares={mine} />
    </>
  );
}
