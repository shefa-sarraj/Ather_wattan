import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

// صور المشاركات: بتنحفظ باسم عشوائي بـ Vercel Blob على الاستضافة، وبـ public/uploads على الجهاز.

export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

/** خطأ برسالة مناسبة للزائر. */
export class UploadError extends Error {}

// النوع من أول بايتات الملف نفسه، مش من اسمه أو من اللي بيقوله المتصفح
function sniff(bytes: Buffer): { extension: string; type: string } | null {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { extension: "jpg", type: "image/jpeg" };
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { extension: "png", type: "image/png" };
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return { extension: "webp", type: "image/webp" };
  return null;
}

/** بيحفظ الصورة وبيرجع رابطها. */
export async function saveImage(file: File): Promise<string> {
  if (file.size > UPLOAD_MAX_BYTES) throw new UploadError("حجم الصورة أكبر من 5 ميغابايت");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) throw new UploadError("نوع الملف غير مسموح، الأنواع المقبولة: JPG و PNG و WebP");
  const name = `${randomBytes(16).toString("hex")}.${kind.extension}`;

  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${name}`, bytes, { access: "public", contentType: kind.type, addRandomSuffix: false });
      return blob.url;
    }
    const folder = path.join(process.cwd(), "public", "uploads");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes);
    return `uploads/${name}`;
  } catch (error) {
    console.error("Could not save uploaded image", error);
    throw new UploadError("تعذر حفظ الصورة، يرجى المحاولة لاحقاً");
  }
}
