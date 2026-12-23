import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReviewDesk } from "@/components/admin/ReviewDesk";
import { isAdmin } from "@/lib/accounts";
import { getUser } from "@/lib/session";
import { countShares, getSharesForReview, type ShareStatus } from "@/lib/shares";

// العنوان كمان ما بيكشف إنه في صفحة إدارة
export async function generateMetadata(): Promise<Metadata> {
  const user = await getUser();
  const admin = user ? await isAdmin(user.id) : false;
  return { title: admin ? "مراجعة المشاركات" : "الصفحة غير موجودة", robots: { index: false } };
}

const STATUSES: ShareStatus[] = ["pending", "approved", "rejected"];

// للمدير بس. أي حدا تاني بيشوف «الصفحة غير موجودة»، زي ما كانت بالموقع القديم.
export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense>
      <Desk searchParams={searchParams} />
    </Suspense>
  );
}

async function Desk({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const user = await getUser();
  if (!user || !(await isAdmin(user.id))) notFound();

  const asked = (await searchParams).status;
  const status = STATUSES.find((s) => s === asked) ?? "pending";
  const [counts, shares] = await Promise.all([countShares(), getSharesForReview(status)]);
  return <ReviewDesk status={status} counts={counts} shares={shares} />;
}
