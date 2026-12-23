"use server";

import { refresh, updateTag } from "next/cache";
import { isAdmin } from "@/lib/accounts";
import { getUser } from "@/lib/session";
import { decideShare } from "@/lib/shares";

export type ReviewState = { message?: string; error?: boolean };

// قرار المدير على مشاركة. الصلاحية بتنفحص من قاعدة البيانات مع كل قرار.
export async function review(_: ReviewState, form: FormData): Promise<ReviewState> {
  const user = await getUser();
  const decision = form.get("decision");
  const id = Number(form.get("id"));
  if (!user || !(await isAdmin(user.id)) || (decision !== "approved" && decision !== "rejected") || !Number.isInteger(id)) {
    return { message: "لم يُحفظ القرار، يرجى المحاولة مرة أخرى.", error: true };
  }

  const note = decision === "rejected" ? [...String(form.get("note") ?? "").trim()].slice(0, 255).join("") : "";
  await decideShare(id, decision, note);
  updateTag("shares"); // لوح المشاركات بيتحدّث فوراً
  refresh();
  return { message: decision === "approved" ? "نُشرت المشاركة." : "رُفضت المشاركة." };
}
