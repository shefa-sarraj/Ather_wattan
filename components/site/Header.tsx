"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { button } from "@/components/ui/button";
import { Tassel } from "@/components/ui/Tassel";
import type { User } from "@/lib/session";
import { AccountLinks, AccountLinksPlaceholder } from "./AccountLinks";
import { navLinkClass } from "./nav";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/cities", label: "المدن" },
  { href: "/landmarks", label: "المعالم" },
  { href: "/share", label: "شارك تراثك" },
];

const isCurrent = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

// الهيدر بتدرّج برجندي فاتح كثير (وردي)، والشعار برجندي. بأول الرئيسية بيكون شفاف فوق صورة البداية، كأنه جزء منها، وبيرجع لونه لما الزائر ينزل.
// الشرّابة بتتعلّق تحت الصفحة الحالية، بتلحق الرابط اللي بيمرّ عليه الزائر،
// وبتنسحب لما ينزل بالصفحة. على الجوال بتتعلّق تحت زر القائمة.
// user: الزائر الداخل (من الجلسة عالسيرفر)، لروابط الدخول والخروج.
export function Header({ user }: { user: Promise<User | null> }) {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const brand = useRef<HTMLAnchorElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [swing, setSwing] = useState(0);
  const [moving, setMoving] = useState(false);
  const [away, setAway] = useState(false);

  const hangUnder = useCallback((item: Element | null) => {
    const target = menuButton.current?.offsetWidth ? menuButton.current : item;
    if (!target) return;
    const box = target.getBoundingClientRect();
    setAt(box.left + box.width / 2);
    setSwing((n) => n + 1);
  }, []);

  const hangHome = useCallback(
    () => hangUnder(nav.current?.querySelector("[aria-current]") ?? brand.current),
    [hangUnder],
  );

  // علامة إنه الجافاسكربت شغّال: الحركات اللي بتخبّي إشي قبل ما يبين بتشتغل بس معها
  useEffect(() => document.documentElement.classList.add("js"), []);

  // الشرّابة بترجع لمكانها كل ما تتغيّر الصفحة أو حجم الشاشة أو يحمّل الخط
  useEffect(() => {
    hangHome();
    document.fonts.ready.then(hangHome);
    addEventListener("resize", hangHome);
    // روابط الحساب بتوصل بعد الهيدر بلحظة، فلما توصل بترجع الشرّابة لمكانها
    const list = new MutationObserver(hangHome);
    list.observe(nav.current!, { childList: true, subtree: true });
    return () => {
      removeEventListener("resize", hangHome);
      list.disconnect();
    };
  }, [hangHome, pathname]);

  useEffect(() => {
    const retract = () => setAway(scrollY > 50);
    retract();
    addEventListener("scroll", retract, { passive: true });
    return () => removeEventListener("scroll", retract);
  }, []);

  const follow = (event: { currentTarget: Element }) => {
    setMoving(true);
    hangUnder(event.currentTarget);
  };
  const followers = { onMouseEnter: follow, onFocus: follow };

  // فوق صورة الرئيسية: شفاف، لحد ما ينزل الزائر أو يفتح القائمة
  const overHero = pathname === "/" && !away && !open;

  return (
    <header
      ref={header}
      data-hero={overHero || undefined}
      className="group/head sticky top-0 z-10 font-sans"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#fbf1ef] via-[#f4e2de] to-[#ebcdc6] transition-opacity duration-400 after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-beige group-data-hero/head:opacity-0"
      />
      <a
        href="#main"
        className="absolute start-4 -top-20 z-20 bg-cream px-4 py-2 text-ink focus:top-3"
      >
        انتقل إلى المحتوى
      </a>

      <div className="grid min-h-21 grid-cols-[auto_1fr] items-center gap-x-5 px-[clamp(20px,5.5vw,96px)] nav:min-h-24 nav:gap-[clamp(18px,2.8vw,44px)]">
        <Link ref={brand} href="/" className="block" {...followers}>
          <Image src="/images/logos.png" alt="أثر وطن" width={589} height={424} sizes="128px" priority className="w-21 transition-[filter] duration-400 group-data-hero/head:brightness-0 group-data-hero/head:invert-[.95] group-data-hero/head:sepia-[.25] nav:w-32" />
        </Link>

        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
          className={`${button(overHero ? "lightQuiet" : "quiet", "small")} justify-self-end nav:hidden`}
        >
          {open ? "إغلاق" : "القائمة"}
        </button>

        <nav
          ref={nav}
          id="site-nav"
          aria-label="القائمة الرئيسية"
          onMouseLeave={hangHome}
          onClick={(event) => {
            // أي رابط بالقائمة بيسكّرها
            if ((event.target as Element).closest("a, button")) setOpen(false);
          }}
          className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100vh-84px)] overflow-y-auto bg-[#f4e2de] px-[clamp(20px,4vw,56px)] pt-1.5 pb-6 nav:static nav:block nav:max-h-none nav:overflow-visible nav:bg-transparent nav:p-0`}
        >
          <ul className="flex flex-col nav:flex-row nav:items-center nav:gap-[clamp(18px,2.8vw,44px)]">
            {links.map(({ href, label }, i) => (
              <li key={href} className={i === 0 ? "nav:ms-auto" : i === links.length - 1 ? "nav:me-auto" : ""}>
                <Link
                  href={href}
                  aria-current={isCurrent(pathname, href) ? "page" : undefined}
                  className={navLinkClass}
                  {...followers}
                >
                  {label}
                </Link>
              </li>
            ))}
            <Suspense fallback={<AccountLinksPlaceholder />}>
              <AccountLinks user={user} followers={followers} />
            </Suspense>
            <li className="mt-4 nav:mt-0">
              <a href="#contact" className={`${button(overHero ? "lightQuiet" : "primary", "small")} flex text-lead! nav:inline-flex`} {...followers}>
                تواصل معنا
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <span
        aria-hidden="true"
        style={{ left: at ?? 0 }}
        className={[
          "pointer-events-none absolute top-[calc(100%-4px)] z-1 -ml-3.25 w-6.5 origin-top text-beige nav:-ml-4.25 nav:w-8.5",
          "drop-shadow-[0_0_0.7px_rgb(74_42_24/0.95)] drop-shadow-[1px_2px_1.5px_rgb(74_42_24/0.45)]",
          moving ? "transition-[left,transform] duration-[600ms,350ms] ease-spring" : "transition-transform duration-350",
          away ? "scale-y-0" : "",
          at === null || open ? "invisible" : "",
        ].join(" ")}
      >
        <Tassel key={swing} className="w-full origin-top animate-swing" />
      </span>
    </header>
  );
}
