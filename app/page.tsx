import { button } from "@/components/ui/button";

// صفحة مؤقتة لفحص الأساس: الألوان والخط والأزرار. الرئيسية الحقيقية بالمرحلة 3.
export default function Home() {
  return (
    <section className="mx-auto grid max-w-3xl gap-8 px-5 py-24">
      <h1 className="text-5xl font-black">الأساس جاهز</h1>
      <p className="text-lg text-olive">الهيدر والتعليقة والفوتر والأزرار، بنفس هوية الموقع.</p>
      <div className="flex flex-wrap gap-3">
        <a href="#" className={button("primary")}>زر رئيسي</a>
        <a href="#" className={button("quiet")}>زر ثانوي</a>
        <button type="button" className={button("primary")} disabled>معطّل</button>
      </div>
      <div className="flex flex-wrap gap-3 rounded-xl bg-wine p-6">
        <a href="#" className={button("light")}>فوق الغامق</a>
        <a href="#" className={button("lightQuiet")}>ثانوي فوق الغامق</a>
      </div>
      <div className="h-[60vh]" />
    </section>
  );
}
