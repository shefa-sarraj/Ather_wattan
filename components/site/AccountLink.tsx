import Link from "next/link";
import { navLinkClass } from "./nav";

// رابط الدخول بالهيدر. بالمرحلة 4 بيصير يقرأ الجلسة: زر «خروج (الاسم)» للي داخل، ورابط الإدارة للمدير.
export function AccountLink() {
  return (
    <Link href="/login" className={navLinkClass}>
      دخول
    </Link>
  );
}
