// نظام أزرار «أثر وطن». نفس الكلاسات لـ<button> و<Link>، فبنصدّر دالة بترجع الكلاسات.
//
// الأنواع
//   primary      الرئيسي: تدرّج برجندي، نص بيج. زر الفعل الأهم.
//   quiet        الثانوي: إطار برجندي بلا تعبئة.
//   light        الرئيسي فوق صورة أو خلفية غامقة: بيج، نص برجندي.
//   lightQuiet   الثانوي فوق الغامق: إطار بيج.
// المقاسات: العادي 54px، و small للهيدر 48px، و wide بعرض المكان كله.
//
// الحركة: لون التعبئة بيدخل من اليمين مع اتجاه القراءة، والزر بيرتفع 3px، وعند الضغط بينزل وبينكمش.

export type ButtonVariant = "primary" | "quiet" | "light" | "lightQuiet";
export type ButtonSize = "normal" | "small" | "wide";

const base = [
  "relative isolate inline-flex items-center justify-center gap-3 overflow-hidden",
  "rounded-[10px] border-0 text-center text-body leading-[1.4] font-bold no-underline cursor-pointer",
  "bg-(image:--bg) bg-(--bg-color) text-(--fg) shadow-[inset_0_0_0_1.5px_var(--edge)]",
  "transition-[transform,color] duration-300 ease-soft",
  // التعبئة اللي بتدخل من اليمين
  "before:absolute before:-inset-px before:-z-10 before:origin-left before:scale-x-0 before:bg-(--fill) before:content-['']",
  "before:transition-[transform,background-color] before:duration-400 before:ease-soft",
  "hover:text-(--fill-fg) hover:-translate-y-[3px] hover:before:origin-right hover:before:scale-x-100",
  "focus-visible:text-(--fill-fg) focus-visible:outline-(--ring) focus-visible:before:origin-right focus-visible:before:scale-x-100",
  "active:scale-96 active:text-(--fill-fg) active:duration-100 active:before:scale-x-100 active:before:bg-(--press)",
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:text-(--fg) disabled:translate-y-0 disabled:before:scale-x-0",
  "aria-busy:cursor-progress aria-busy:opacity-55 aria-busy:before:scale-x-0",
].join(" ");

const variants: Record<ButtonVariant, string> = {
  primary:
    "[--bg:linear-gradient(to_left,var(--color-wine),var(--color-wine-light))] [--bg-color:transparent] [--fg:var(--color-beige)] [--edge:transparent] [--fill:var(--color-ink)] [--fill-fg:var(--color-beige)] [--press:var(--color-ink-deep)] [--ring:var(--color-ink)]",
  quiet:
    "[--bg:none] [--bg-color:transparent] [--fg:var(--color-wine)] [--edge:var(--color-wine)] [--fill:var(--color-wine)] [--fill-fg:var(--color-beige)] [--press:var(--color-wine-deep)] [--ring:var(--color-ink)]",
  light:
    "[--bg:none] [--bg-color:var(--color-beige)] [--fg:var(--color-wine)] [--edge:transparent] [--fill:var(--color-ink)] [--fill-fg:var(--color-beige)] [--press:var(--color-ink-deep)] [--ring:var(--color-beige)]",
  lightQuiet:
    "[--bg:none] [--bg-color:transparent] [--fg:var(--color-beige)] [--edge:var(--color-beige)] [--fill:var(--color-beige)] [--fill-fg:var(--color-wine)] [--press:#e6d4b5] [--ring:var(--color-beige)]",
};

const sizes: Record<ButtonSize, string> = {
  normal: "min-h-[54px] px-[30px] py-2",
  small: "min-h-12 px-6 py-1.5",
  wide: "min-h-[54px] w-full px-3 py-2",
};

export function button(variant: ButtonVariant = "primary", size: ButtonSize = "normal"): string {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}
