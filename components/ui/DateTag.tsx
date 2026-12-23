// تاريخ قصير زي 23/12/2026، مع التاريخ الكامل للمتصفح
export function DateTag({ date }: { date: Date }) {
  const day = date.toISOString().slice(0, 10);
  return <time dateTime={day}>{day.split("-").reverse().join("/")}</time>;
}
