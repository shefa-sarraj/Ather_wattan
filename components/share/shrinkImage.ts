// الاستضافة (Vercel) بتقبل لحد 4.5 ميغابايت بالطلب الواحد. فالصورة الأكبر من 4 ميغابايت
// بيصغّرها المتصفح قبل الإرسال: نفس الصورة بأبعاد أصغر شوي، فبتمرق والزائر ما بيحس بإشي.
const LIMIT = 4 * 1024 * 1024;

export async function shrinkImage(file: File): Promise<File> {
  if (file.size <= LIMIT) return file;
  const bitmap = await createImageBitmap(file);
  let side = 2560;
  for (let quality = 0.9; quality >= 0.5; quality -= 0.1, side *= 0.85) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", quality));
    if (blob && blob.size <= LIMIT) return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
  }
  return file;
}
