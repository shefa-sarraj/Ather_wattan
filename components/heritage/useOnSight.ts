"use client";

import { useEffect, type RefObject } from "react";

/** بتشغّل run مرة وحدة، أول ما يبين العنصر على الشاشة. margin بتكبّر أو بتصغّر منطقة الشاشة. */
export function useOnSight(ref: RefObject<Element | null>, margin: string, run: () => void) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          observer.disconnect();
          run();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin, run]);
}

/** هل الزائر طالب تقليل الحركة؟ */
export const prefersCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
