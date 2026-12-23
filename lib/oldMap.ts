// الخريطة القديمة بصفحة المعالم: فلسطين كاملة من إحداثيات حقيقية، بخطوط ناعمة كأنها مرسومة باليد.

/** حدود فلسطين [خط الطول، خط العرض]، من الشمال مع الساحل ولف. */
export const MAP_BORDER: [number, number][] = [
  [35.1, 33.09], [35.07, 32.98], [35.07, 32.92], [35.04, 32.83], [34.96, 32.83], [34.93, 32.6], [34.89, 32.48], [34.85, 32.32],
  [34.78, 32.1], [34.75, 32.04], [34.64, 31.82], [34.54, 31.66], [34.43, 31.53], [34.22, 31.32], [34.27, 31.21], [34.4, 30.83],
  [34.55, 30.4], [34.9, 29.49], [34.97, 29.55], [35.02, 29.95], [35.17, 30.45], [35.39, 30.95], [35.45, 31.25], [35.48, 31.5],
  [35.55, 31.77], [35.53, 31.95], [35.56, 32.2], [35.57, 32.45], [35.57, 32.68], [35.65, 32.74], [35.65, 32.9], [35.62, 33.05],
  [35.63, 33.24], [35.57, 33.28], [35.53, 33.11], [35.33, 33.06],
];

export type Spot = {
  /** مكانه الحقيقي: خط الطول، خط العرض، جهة اسم المدينة، ونزول الاسم */
  where: [longitude: number, latitude: number, side: "west" | "east", drop: number];
  /** مكان المجسّم على الورقة بالمية: من الشمال، من فوق، العرض، الطول */
  box: [x: number, y: number, w: number, h: number];
  /** وين بينربط الخيط بالمجسّم: r يمين، l يسار، b تحت الاسم، t فوق المجسّم */
  tie: "r" | "l" | "b" | "t";
};

/** المعالم على الخريطة، بهالترتيب. */
export const LANDMARK_SPOTS: Record<string, Spot> = {
  "nablus-old-city": { where: [35.26, 32.22, "east", 12], box: [50, 4.5, 20.5, 28.5], tie: "l" },
  "tell-es-sultan": { where: [35.444, 31.871, "east", 0], box: [74.5, 4.5, 20.5, 28.5], tie: "b" },
  "holy-sepulchre": { where: [35.235, 31.778, "west", 12], box: [50, 35.5, 20.5, 28.5], tie: "l" },
  "dome-of-the-rock": { where: [35.235, 31.778, "west", 12], box: [74.5, 34, 20.5, 30], tie: "t" },
  "ibrahimi-mosque": { where: [35.11, 31.525, "west", 12], box: [50, 67.5, 20.5, 28.5], tie: "l" },
  "nativity-church": { where: [35.207, 31.704, "east", 24], box: [74.5, 67.5, 20.5, 28.5], tie: "t" },
  "old-jaffa": { where: [34.752, 32.053, "east", 12], box: [3.6, 32.5, 21, 30], tie: "r" },
  "omari-mosque": { where: [34.464, 31.504, "west", 12], box: [3.6, 66, 21, 30], tie: "r" },
  "acre-citadel": { where: [35.07, 32.92, "east", 12], box: [5, 9, 17, 13], tie: "r" },
};

const round1 = (value: number) => Math.round(value * 10) / 10;

/** نقطة على الخريطة من خط الطول والعرض. */
export const sheetPoint = ([longitude, latitude]: [number, number]): [number, number] => [
  round1((longitude - 34.15) * 289),
  round1((33.35 - latitude) * 340),
];

/** مسار ناعم بيمرق من كل النقاط. */
export function smoothPath(points: [number, number][], close = true): string {
  const p = points.map(sheetPoint);
  const n = p.length;
  const at = (i: number) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let path = `M${p[0].join(" ")}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const values = [b[0] + (c[0] - a[0]) / 8, b[1] + (c[1] - a[1]) / 8, c[0] - (d[0] - b[0]) / 8, c[1] - (d[1] - b[1]) / 8, c[0], c[1]];
    path += `C${values.map((v) => v.toFixed(1)).join(" ")}`;
  }
  return path + (close ? "Z" : "");
}
