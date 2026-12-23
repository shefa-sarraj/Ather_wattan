"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useActionState, useEffect, useRef, useState } from "react";
import { button } from "@/components/ui/button";
import { Notice } from "@/components/ui/Notice";
import { logIn, type LoginState } from "@/lib/actions/account";
import styles from "./account.module.css";
import { GateDoor } from "./GateDoor";
import { NextField } from "./NextField";
import { openGate } from "./openGate";

// الدخول: البوابة بتضل مسكّرة، وبتتهزّ مع كل كلمة سر غلط. لما الدخول ينجح الورقة بترحّب بالزائر،
// والبوابة بتنفتح وبتفوّته عالصفحة اللي كان رايح عليها.
export function LoginForm() {
  const [state, send, pending] = useActionState(logIn, { email: "" } satisfies LoginState);
  const acc = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLSpanElement>(null);
  const router = useRouter();

  // كل محاولة غلط بتهزّ الباب من جديد
  const [shakes, setShakes] = useState(0);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.error) setShakes(shakes + 1);
  }

  const welcome = state.welcome;
  useEffect(() => {
    if (!welcome) return;
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      router.replace(welcome.next);
    };
    const backup = setTimeout(go, 9000); // احتياط لو الأنيميشن تعطّل
    openGate(acc.current!, veil.current!).then(go);
    return () => {
      clearTimeout(backup);
      document.documentElement.style.overflow = "";
    };
  }, [welcome, router]);

  if (welcome) {
    return (
      <>
        <div ref={acc} className={`${styles.acc} ${styles.enter}`}>
          <section className={styles.paper} role="status">
            <h1>أهلاً، <bdi>{welcome.name}</bdi></h1>
            <p className={styles.swap}>جارٍ فتح البوابة…</p>
          </section>
          <GateDoor />
        </div>
        <span ref={veil} className={styles.veil} aria-hidden="true" />
      </>
    );
  }

  return (
    <div className={`${styles.acc} ${state.error ? styles.locked : ""}`}>
      <section className={styles.paper}>
        <h1>تسجيل الدخول</h1>
        <p className={styles.swap}>
          ليس لديك حساب؟ <Link href="/register">أنشئ حساباً</Link>
        </p>
        {state.error && <Notice error>{state.error}</Notice>}
        <form action={send}>
          <Suspense>
            <NextField />
          </Suspense>
          <div>
            <label htmlFor="email">البريد الإلكتروني</label>
            <input id="email" type="email" name="email" defaultValue={state.email} autoComplete="email" spellCheck={false} dir="ltr" required />
          </div>
          <div>
            <label htmlFor="password">كلمة المرور</label>
            <input id="password" type="password" name="password" autoComplete="current-password" dir="ltr" required />
          </div>
          <button type="submit" className={`${button()} ${styles.send}`} aria-busy={pending || undefined}>
            دخول
          </button>
        </form>
      </section>
      <GateDoor key={shakes} />
    </div>
  );
}
