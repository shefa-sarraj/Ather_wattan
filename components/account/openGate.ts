// بعد ما الدخول ينجح: المفتاح بيفوت بالقفل وبيلفّ، الباب بينفتح والضو بيطلع منه،
// وبنفوت من الباب لحد ما الضو يغطي الشاشة. بترجع لما يخلص كل إشي.
export async function openGate(acc: HTMLElement, veil: HTMLElement) {
  const part = (name: string) => acc.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const [gate, door, key] = [part("gate"), part("door"), part("key")];
  const ease = "cubic-bezier(.3,.7,.2,1)";
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await wait(1200);
    await veil.animate({ opacity: [0, 1] }, { duration: 400, fill: "forwards" }).finished;
    return;
  }

  scrollTo({ top: 0, behavior: "instant" });
  await wait(500);

  // المفتاح: من مكانه المعلّق لحلقة الباب بالنص، وبعدين بيلفّ
  const k = key.getBoundingClientRect();
  const d = door.getBoundingClientRect();
  const at = `translate(${d.left + d.width / 2 - (k.left + k.width / 2)}px,${d.top + d.height * 0.47 - (k.top + k.height * 0.2)}px)`;
  await key.animate([{ transform: "rotate(14deg)" }, { transform: `${at} rotate(0deg) scale(.8)` }], { duration: 900, easing: ease, fill: "forwards" }).finished;
  await key.animate(
    [
      { transform: `${at} rotate(0deg) scale(.8)` },
      { transform: `${at} rotate(90deg) scale(.8)`, opacity: 1 },
      { transform: `${at} rotate(90deg) scale(.8)`, opacity: 0 },
    ],
    { duration: 650, easing: "ease-in-out", fill: "forwards" },
  ).finished;

  // الباب بينفتح، والضو بيطلع من جوّا
  const open = { duration: 1500, easing: ease, fill: "forwards" } as const;
  part("right").animate({ transform: ["none", "rotateY(-84deg)"], filter: ["none", "brightness(.6)"] }, open);
  part("left").animate({ transform: ["none", "rotateY(84deg)"], filter: ["none", "brightness(.6)"] }, open);
  door.querySelector("img")!.animate({ filter: ["brightness(.45)", "brightness(1.08)"] }, open);
  part("light").animate({ opacity: [0, 0.9] }, open);
  gate.animate({ filter: ["drop-shadow(0 10px 12px rgb(50 28 14/.3))", "drop-shadow(0 0 40px rgb(255 226 170/.9))"] }, open);
  await wait(900);

  // بنفوت من الباب: بنكبّر الفتحة لحد ما تغطي الشاشة
  const g = gate.getBoundingClientRect();
  const o = door.getBoundingClientRect();
  const cx = o.left + o.width / 2;
  const cy = o.top + o.height / 2;
  const scale = Math.max(innerWidth / o.width, innerHeight / o.height) * 1.6;
  gate.style.transformOrigin = `${cx - g.left}px ${cy - g.top}px`;
  document.documentElement.style.overflow = "hidden";
  gate.animate({ transform: ["none", `translate(${innerWidth / 2 - cx}px,${innerHeight / 2 - cy}px) scale(${scale})`] }, { duration: 1300, easing: "cubic-bezier(.55,0,.75,.4)", fill: "forwards" });
  await veil.animate({ opacity: [0, 0, 1] }, { duration: 1300, easing: "ease-in", fill: "forwards" }).finished;
}
