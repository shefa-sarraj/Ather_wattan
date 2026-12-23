/** توحيد أشكال الحروف عشان البحث يلاقي «اريحا» و«أريحا» وحدة. */
export const normalizeArabic = (text: string) =>
  text
    .trim()
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
