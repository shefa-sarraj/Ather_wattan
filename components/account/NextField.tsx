"use client";

import { useSearchParams } from "next/navigation";

// الصفحة اللي كان الزائر رايح عليها قبل ما نطلب منه يدخل (?next=/share)
export function NextField() {
  return <input type="hidden" name="next" value={useSearchParams().get("next") ?? "/"} />;
}
