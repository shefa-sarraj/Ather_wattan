import Link from "next/link";
import { button } from "@/components/ui/button";

// صفحة «مش موجود»: نفس كلام وزر الموقع القديم، بخط الموقع ومسافاته
export function NotFound({ title, back, label }: { title: string; back: string; label: string }) {
  return (
    <section className="mx-auto flex min-h-[calc(100svh-var(--head))] w-[min(1320px,100%-2*var(--pad))] flex-col justify-center py-24 text-center">
      <h1 className="text-h1 leading-[1.1] font-black text-balance">{title}</h1>
      <p className="mt-3 text-lead">ربما تغيّر الرابط أو كُتب بشكل غير صحيح.</p>
      <Link href={back} className={`${button()} mt-6 self-center`}>{label}</Link>
    </section>
  );
}
