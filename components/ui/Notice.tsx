import type { ReactNode } from "react";

// رسالة للزائر: خضرا للنجاح، وحمرا للخطأ (والخطأ بينقرأ فوراً لقارئ الشاشة)
export function Notice({ error, className = "", children }: { error?: boolean; className?: string; children: ReactNode }) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`border-s-4 px-[18px] py-3.5 [&_a]:text-inherit [&_a]:underline [&_a]:underline-offset-[.3em] ${
        error ? "border-[#a31515] bg-[#faeceb] text-[#7c0e10]" : "border-[#2e6b46] bg-[#ebf3ed] text-[#1f4d32]"
      } ${className}`}
    >
      {children}
    </p>
  );
}
