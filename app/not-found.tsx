import type { Metadata } from "next";
import { NotFound } from "@/components/site/NotFound";

export const metadata: Metadata = { title: "الصفحة غير موجودة" };

export default function PageNotFound() {
  return <NotFound title="الصفحة غير موجودة" back="/" label="الرئيسية" />;
}
