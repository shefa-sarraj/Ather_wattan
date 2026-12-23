"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { findCityId } from "@/lib/cities";
import { getUser } from "@/lib/session";
import { addShare, SHARE_KINDS } from "@/lib/shares";
import { saveImage, UploadError } from "@/lib/uploads";

export type ShareState = { kind: string; city: string; text: string; message?: string; error?: boolean };

// «شارك تراثك»: نص أو صورة (أو الاثنين) من مدينة، وبتستنى موافقة الإدارة قبل ما تنشر
export async function sendShare(_: ShareState, form: FormData): Promise<ShareState> {
  const user = await getUser();
  if (!user) redirect("/login?next=/share");

  const text = (form.get("text") as string | null)?.trim() ?? "";
  const kept = { kind: String(form.get("kind") ?? ""), city: String(form.get("city") ?? ""), text };
  const failed = (message: string) => ({ ...kept, message, error: true });
  const file = form.get("image");
  const image = file instanceof File && file.size > 0 ? file : null;

  if (!SHARE_KINDS.includes(kept.kind)) return failed("نوع التراث غير صحيح");
  if (!text && !image) return failed("الرجاء كتابة نص أو رفع صورة");
  if ([...text].length > 10000) return failed("النص طويل جداً، الحد الأقصى 10000 حرف");
  const cityId = await findCityId(kept.city);
  if (!cityId) return failed("المدينة غير موجودة في قاعدة البيانات");

  let imagePath: string | null = null;
  try {
    if (image) imagePath = await saveImage(image);
  } catch (error) {
    if (error instanceof UploadError) return failed(error.message);
    throw error;
  }

  await addShare({ userId: user.id, cityId, kind: kept.kind, content: text, image: imagePath });
  refresh(); // «مشاركاتي» بتبيّن المشاركة الجديدة
  return { kind: SHARE_KINDS[0], city: "", text: "", message: "تم إرسال مشاركتك بنجاح! شكراً لك على إثراء التراث الفلسطيني." };
}
