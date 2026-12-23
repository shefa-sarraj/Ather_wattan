"use client";

import Link from "next/link";
import { useActionState } from "react";
import { button } from "@/components/ui/button";
import { Notice } from "@/components/ui/Notice";
import { register, type RegisterState } from "@/lib/actions/account";
import styles from "./account.module.css";
import { GateDoor } from "./GateDoor";

// إنشاء حساب: نفس ورقة الدخول وبابها. بعد ما الحساب ينعمل، الورقة بتدلّ عالدخول.
export function RegisterForm() {
  const [state, send, pending] = useActionState(register, { username: "", email: "" } satisfies RegisterState);

  return (
    <div className={styles.acc}>
      <section className={styles.paper}>
        <h1>إنشاء حساب</h1>
        {state.done ? (
          <Notice>
            تم إنشاء الحساب. يمكنك الآن <Link href="/login">تسجيل الدخول</Link> ومشاركة تراثك.
          </Notice>
        ) : (
          <>
            <p className={styles.swap}>
              لديك حساب؟ <Link href="/login">سجّل الدخول</Link>
            </p>
            {state.error && <Notice error>{state.error}</Notice>}
            <form action={send}>
              <div>
                <label htmlFor="username">الاسم الذي يظهر مع مشاركاتك</label>
                <input id="username" type="text" name="username" maxLength={100} defaultValue={state.username} autoComplete="username" spellCheck={false} required />
              </div>
              <div>
                <label htmlFor="email">البريد الإلكتروني</label>
                <input id="email" type="email" name="email" defaultValue={state.email} autoComplete="email" spellCheck={false} dir="ltr" required />
              </div>
              <div>
                <label htmlFor="password">كلمة المرور</label>
                <input id="password" type="password" name="password" minLength={8} autoComplete="new-password" dir="ltr" aria-describedby="password-hint" required />
                <p className={styles.hint} id="password-hint">8 أحرف على الأقل.</p>
              </div>
              <div>
                <label htmlFor="confirm">تأكيد كلمة المرور</label>
                <input id="confirm" type="password" name="confirm" autoComplete="new-password" dir="ltr" required />
              </div>
              <button type="submit" className={`${button()} ${styles.send}`} aria-busy={pending || undefined}>
                إنشاء حساب
              </button>
            </form>
          </>
        )}
      </section>
      <GateDoor />
    </div>
  );
}
