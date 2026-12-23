"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { use } from "react";
import { logOut } from "@/lib/actions/account";
import type { User } from "@/lib/session";
import { navLinkClass } from "./nav";

type Followers = { onMouseEnter: (event: { currentTarget: Element }) => void; onFocus: (event: { currentTarget: Element }) => void };

// روابط الحساب بالهيدر: «دخول» للزائر، و«خروج (الاسم)» للي داخل، ورابط الإدارة للمدير.
// الجلسة بتوصل من السيرفر كوعد (Promise)، فباقي الهيدر ما بيستناها.
export function AccountLinks({ user, followers }: { user: Promise<User | null>; followers: Followers }) {
  const pathname = usePathname();
  const me = use(user);

  if (!me) {
    return (
      <li {...followers}>
        <Link
          href="/login"
          aria-current={pathname === "/login" || pathname === "/register" ? "page" : undefined}
          className={navLinkClass}
        >
          دخول
        </Link>
      </li>
    );
  }

  return (
    <>
      {me.role === "admin" && (
        <li {...followers}>
          <Link href="/admin" aria-current={pathname.startsWith("/admin") ? "page" : undefined} className={navLinkClass}>
            الإدارة
          </Link>
        </li>
      )}
      <li {...followers}>
        <form action={logOut}>
          <button type="submit" className={navLinkClass}>
            خروج (<bdi>{me.name}</bdi>)
          </button>
        </form>
      </li>
    </>
  );
}

/** مكان روابط الحساب لحد ما توصل الجلسة: نفس العرض بلا ما يبين إشي. */
export function AccountLinksPlaceholder() {
  return (
    <li aria-hidden="true">
      <span className={`${navLinkClass} invisible`}>دخول</span>
    </li>
  );
}
