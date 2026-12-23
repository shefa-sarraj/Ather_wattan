// مسار الصورة كما يُعرض بالموقع. قاعدة البيانات أحياناً بتخزّن اسم الملف لحاله (jerosalem.jpeg)
// وأحياناً مع مجلده (media/x.png)، وصور المشاركات الجديدة رابط كامل.
export function imageSrc(path: string | null | undefined): string | null {
  const value = path?.trim();
  if (!value) return null;
  if (/^https?:\/\//.test(value)) return value;
  const full = value.includes("/") ? value : `images/${value}`;
  return `/${full.split("/").map(encodeURIComponent).join("/")}`;
}
