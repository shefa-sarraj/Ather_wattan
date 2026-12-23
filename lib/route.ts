// مسار الرحلة بين المدن، من الشمال للجنوب. نفس الترتيب بالرئيسية وبوابة المدن والخريطة.
// رقم المدينة: [خط الطول، خط العرض، جهة الاسم على الخريطة]
export const CITY_ROUTE: [id: number, longitude: number, latitude: number, side: "west" | "east" | "list"][] = [
  [3, 34.99, 32.8, "west"],
  [5, 35.3, 32.46, "east"],
  [11, 35.37, 32.32, "east"],
  [16, 35.26, 32.22, "east"],
  [6, 35.03, 32.31, "west"],
  [7, 34.97, 32.19, "west"],
  [2, 34.752, 32.053, "west"],
  [10, 35.18, 32.085, "east"],
  [9, 35.205, 31.9, "west"],
  [8, 35.45, 31.86, "east"],
  [1, 35.235, 31.778, "east"],
  [13, 35.225, 31.7, "list"],
  [4, 35.203, 31.705, "list"],
  [12, 35.187, 31.715, "list"],
  [15, 35.1, 31.53, "west"],
  [14, 34.45, 31.505, "west"],
];

const stops = CITY_ROUTE.map(([id]) => id);

/** مكان المدينة على المسار. المدينة اللي مش عليه بتيجي بالآخر. */
export const routeIndex = (id: number) => {
  const i = stops.indexOf(id);
  return i === -1 ? stops.length : i;
};

/** المدينة التالية على المسار، وبعد آخر مدينة بنرجع للأولى. */
export const nextOnRoute = (id: number) => stops[(stops.indexOf(id) + 1) % stops.length];
