import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/cities", label: "المدن" },
  { href: "/landmarks", label: "المعالم" },
  { href: "/shares", label: "مشاركات الناس" },
  { href: "/share", label: "شارك تراثك" },
];

// الفوتر بنفس ثوب الهيدر: برجندي متدرّج ونص بيج. التدرّج مقلوب، فالطرف الأغمق لفوق.
// فوقه قماشة بيج عريضة بتغطي أعلاه، طرفها متموّج ومدرزة بخيط دهبي، ومن كل موجة بتتدلّى شرّابة زي شرّابة الهيدر.
// القطعة 50px بتتكرّر على العرض كله.
const cord = [
  "<svg xmlns='http://www.w3.org/2000/svg' width='50' height='76'>",
  "<path d='M0 0H50V24C44 34 34 38 25 38S6 34 0 24Z' fill='#ebdcc3'/><path d='M0 4H50' stroke='#d7a646' stroke-width='1.5' stroke-dasharray='3.5 2.5'/>",
  "<path d='M50 18C44 28 34 32 25 32S6 28 0 18' fill='none' stroke='#d7a646' stroke-width='1.5' stroke-dasharray='3.5 2.5'/>",
  "<g transform='translate(17.35 35) scale(.45)' fill='none' stroke='#f5ede0' stroke-width='3' stroke-linecap='round'>",
  "<path d='M17 0V30'/><circle cx='17' cy='35' r='6' fill='#f5ede0' stroke='none'/>",
  "<path d='M15 41Q6 52 5 82M15.5 41Q10 54 9.5 85M16 41Q13.5 56 13.5 87M17 41V88M18 41Q20.5 56 20.5 87M18.5 41Q24 54 24.5 85M19 41Q28 52 29 82'/>",
  "<path d='M11.5 45h11' stroke='#d7a646' stroke-width='4'/>",
  "</g></svg>",
].join("");
const fringe = `url("data:image/svg+xml,${encodeURIComponent(cord)}") 0 0 / 50px 76px repeat-x`;

// رابط الفوتر: قطعة بيج بتنسحب من اليمين، والكلمة بتصير بلون النص
const linkClass = [
  "relative isolate inline-flex min-h-11 items-center justify-center rounded-md px-4 py-1 text-body font-bold text-beige no-underline",
  "transition-[color,transform] duration-[250ms,350ms] ease-soft active:scale-96",
  "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:rounded-[inherit] before:bg-beige before:transition-transform before:duration-350 before:ease-soft before:content-['']",
  "hover:-translate-y-[3px] hover:text-ink hover:before:origin-right hover:before:scale-x-100",
  "focus-visible:text-ink focus-visible:outline-beige focus-visible:before:origin-right focus-visible:before:scale-x-100",
].join(" ");

export function Footer() {
  return (
    <footer
      id="contact"
      className="relative grid grid-cols-1 justify-items-center gap-4.5 bg-linear-to-t from-[#94364a] via-wine-light to-[#76212f] px-[clamp(20px,5.5vw,96px)] pt-[clamp(104px,13vh,124px)] pb-6.5 text-center text-body leading-[1.6] text-beige nav:grid-cols-[auto_1fr_auto] nav:items-center nav:justify-items-stretch nav:gap-x-[clamp(24px,5vw,90px)] nav:gap-y-6.5 nav:text-start"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-19 drop-shadow-[0_3px_3px_rgb(40_10_17/0.45)]"
        style={{ background: fringe }}
      />

      <Link href="/" className="block">
        <Image
          src="/images/logos.png"
          alt="أثر وطن"
          width={589}
          height={424}
          sizes="170px"
          className="w-[clamp(120px,11vw,170px)] brightness-0 invert-[.95] sepia-[.25]"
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
        <bdi className="block text-h3 leading-[1.4] font-extrabold">athar-waten</bdi>
      </p>

      <small className="col-span-full text-center text-note text-rose">
        بعض صور الموقع توضيحية ومولّدة بالذكاء الاصطناعي. © 2026 أثر وطن
      </small>
    </footer>
  );
}
