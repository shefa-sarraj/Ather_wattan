import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/cities", label: "المدن" },
  { href: "/landmarks", label: "المعالم" },
  { href: "/shares", label: "مشاركات الناس" },
  { href: "/share", label: "شارك تراثك" },
];

// طرف القماش البيج بهدبه، فوق الفوتر البرجندي
const fringe =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='24'%3E%3Cg fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round'%3E%3Cpath d='M1 0L10 7L19 0M10 0V7M10 8Q7 14 6.4 21M10 8Q8.8 15 8.8 23M10 8Q11.2 15 11.2 23M10 8Q13 14 13.6 21'/%3E%3C/g%3E%3Ccircle cx='10' cy='7.6' r='2.3'/%3E%3C/svg%3E\") 0 0 / 25px 30px repeat-x";

// رابط الفوتر: قطعة بيج بتنسحب من اليمين، والكلمة بتصير بلون النص
const linkClass = [
  "relative isolate inline-flex min-h-11 items-center justify-center rounded-md px-4 py-1 text-[1.2rem] font-bold text-beige no-underline",
  "transition-[color,transform] duration-[250ms,350ms] ease-soft active:scale-96",
  "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:rounded-[inherit] before:bg-beige before:transition-transform before:duration-350 before:ease-soft before:content-['']",
  "hover:-translate-y-[3px] hover:text-ink hover:before:origin-right hover:before:scale-x-100",
  "focus-visible:text-ink focus-visible:outline-beige focus-visible:before:origin-right focus-visible:before:scale-x-100",
].join(" ");

export function Footer() {
  return (
    <footer
      id="contact"
      className="relative grid grid-cols-1 justify-items-center gap-4.5 border-t-12 border-beige bg-wine px-[clamp(20px,5.5vw,96px)] pt-[clamp(56px,9vh,84px)] pb-6.5 text-center text-[1.05rem] leading-[1.6] text-beige nav:grid-cols-[auto_1fr_auto] nav:items-center nav:justify-items-stretch nav:gap-x-[clamp(24px,5vw,90px)] nav:gap-y-6.5 nav:text-start"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-7.5 bg-beige"
        style={{ mask: fringe, WebkitMask: fringe }}
      />

      <Link href="/" className="block">
        <Image
          src="/images/logos.png"
          alt="أثر وطن"
          width={589}
          height={424}
          sizes="170px"
          className="w-[clamp(120px,11vw,170px)] brightness-0 invert"
        />
      </Link>

      <nav aria-label="روابط الفوتر" className="grid grid-cols-2 gap-x-[clamp(4px,1vw,16px)] gap-y-1.5 nav:flex nav:flex-wrap nav:justify-center">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} className={linkClass}>
            {label}
          </Link>
        ))}
      </nav>

      <p>
        تواصل معنا على إنستغرام وفيسبوك
        <bdi className="block text-2xl leading-[1.4] font-extrabold">athar-waten</bdi>
      </p>

      <small className="col-span-full text-center text-[0.95rem] text-rose">
        بعض صور الموقع توضيحية ومولّدة بالذكاء الاصطناعي. © 2026 أثر وطن
      </small>
    </footer>
  );
}
