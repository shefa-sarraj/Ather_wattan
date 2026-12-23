import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

// الروابط القديمة (about.php?id=1&s=food ...) بتنقل دايماً للرابط الجديد، عشان ما تنكسر روابط الناس المحفوظة والمنشورة
const PAGES: Record<string, (id: string | null, section: string | null) => string> = {
  index: () => "/",
  city: () => "/cities",
  about: (id, section) => (id ? `/cities/${id}${section ? `/${section}` : ""}` : "/cities"),
  food: (id) => (id ? `/cities/${id}/food` : "/cities"),
  heritage: (id) => (id ? `/cities/${id}/heritage` : "/cities"),
  stories: (id) => (id ? `/cities/${id}/stories` : "/cities"),
  landmarks: () => "/landmarks",
  landmark: (id) => (id ? `/landmarks/${id}` : "/landmarks"),
  shared_history: () => "/shares",
  sharing_history: () => "/share",
  login: () => "/login",
  register: () => "/register",
  admin: () => "/admin",
};

export function proxy(request: NextRequest) {
  // «شارك تراثك» بس للي داخل: الباقي بيروح عالدخول، وبعدها بيرجع هون
  if (request.nextUrl.pathname === "/share") {
    if (request.cookies.has(SESSION_COOKIE)) return;
    return NextResponse.redirect(new URL("/login?next=/share", request.url));
  }

  const page = request.nextUrl.pathname.slice(1, -".php".length);
  const to = PAGES[page];
  if (!to) return;
  const query = request.nextUrl.searchParams;
  const id = query.get("id")?.match(/^[\w-]+$/)?.[0] ?? null;
  const section = query.get("s")?.match(/^(food|heritage|stories)$/)?.[0] ?? null;
  return NextResponse.redirect(new URL(to(id, section), request.url), 308);
}

export const config = { matcher: ["/:page.php", "/share"] };
