"use client";

import { useActionState, useState } from "react";
import { button } from "@/components/ui/button";
import { Notice } from "@/components/ui/Notice";
import { sendShare, type ShareState } from "@/lib/actions/share";
import styles from "./share.module.css";
import { shrinkImage } from "./shrinkImage";

const MAX_BYTES = 5 * 1024 * 1024;

type Props = { kinds: string[]; cities: { value: string; label: string }[] };

// رسالة «شارك تراثك»: نوع المشاركة، المدينة، النص، وصورة اختيارية بتبيّن معاينتها قبل الإرسال
export function ShareForm({ kinds, cities }: Props) {
  const [state, send, pending] = useActionState(sendShare, { kind: kinds[0], city: "", text: "" } satisfies ShareState);
  const [preview, setPreview] = useState<string | null>(null);

  // بعد الإرسال الناجح الفورم بيرجع فاضي، فالمعاينة كمان
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (!state.error) setPreview(null);
  }

  async function pick(input: HTMLInputElement) {
    let file = input.files?.[0];
    const tooBig = !!file && file.size > MAX_BYTES;
    input.setCustomValidity(tooBig ? "حجم الصورة أكبر من 5 ميغابايت" : "");
    input.reportValidity();
    if (file && !tooBig) {
      const small = await shrinkImage(file).catch(() => file!);
      if (small !== file) {
        const list = new DataTransfer();
        list.items.add(small);
        input.files = list.files;
        file = small;
      }
    }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  return (
    <div className={styles.form}>
      {state.message && <Notice error={state.error} className={styles.notice}>{state.message}</Notice>}
      <section className={styles.letter}>
        <form action={send}>
          <fieldset className={styles.kinds}>
            <legend>شو بدك تشارك؟</legend>
            <div>
              {kinds.map((kind) => (
                <label key={kind}>
                  <input type="radio" name="kind" value={kind} defaultChecked={kind === state.kind} />
                  <span>{kind}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="city">من أي مدينة؟</label>
            <select id="city" name="city" defaultValue={state.city || cities[0]?.value} key={state.city}>
              {cities.map((city) => (
                <option key={city.value} value={city.value}>{city.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="story">احكيلنا</label>
            <textarea id="story" name="text" rows={7} autoComplete="off" maxLength={10000} defaultValue={state.text} />
          </div>
          <div className={styles.attach}>
            <input type="file" name="image" id="image" accept="image/jpeg,image/png,image/webp" aria-describedby="file-note" onChange={(event) => pick(event.currentTarget)} />
            <label className={`${button("quiet")} ${styles.pick}`} htmlFor="image">أرفق صورة</label>
            <p className={styles.hint} id="file-note">JPG أو PNG أو WebP، حتى 5 ميغابايت.</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- معاينة ملف من جهاز الزائر */}
            {preview && <img className={styles.preview} src={preview} alt="معاينة الصورة المختارة" />}
          </div>
          <button type="submit" className={`${button()} ${styles.send}`} aria-busy={pending || undefined}>
            أرسل المشاركة
          </button>
        </form>
      </section>
    </div>
  );
}
