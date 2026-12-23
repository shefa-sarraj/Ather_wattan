// تنظيف النصوص اللي جاية من قاعدة البيانات، وتحويل النص الطويل لفقرات وعناوين وقوائم.

/** علامات التنصيص "..." بتصير «...»، بلا فراغ قبل الترقيم. */
export function arabicQuotes(value: string): string {
  return value
    .replace(/"\s*([^"]*?)\s*"/g, " «$1» ")
    .replace(/» +(?=[.،؛:!؟)])/g, "»")
    .replace(/(?<=[ـ(]) +«/g, "«")
    .replace(/ {2,}/g, " ");
}

/** نص قصير (اسم، لقب، عنوان): بلا فراغات زايدة ولا تنصيص حواليه. */
export function cleanText(value: string | null | undefined): string {
  let text = (value ?? "").trim();
  const quoted = text.match(/^"([^"]*)"$/);
  if (quoted) text = quoted[1].trim();
  return arabicQuotes(text).trim();
}

/** نص مكتوب كتلة وحدة بيتقسّم لفقرات عند نهايات الجمل، كل فقرة تقريباً بطول length حرف. */
export function splitParagraphs(value: string, length = 420): string {
  const paragraphs = [""];
  for (const sentence of value.trim().split(/(?<=[.؟!])\s+/)) {
    if (paragraphs.at(-1)!.length >= length) paragraphs.push("");
    paragraphs[paragraphs.length - 1] += `${sentence} `;
  }
  return paragraphs.join("\n");
}

export type RichBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: { label?: string; text: string }[] };

/** نص متعدد الأسطر: كل سطر فقرة، «## » عنوان، «- » عنصر قائمة («الاسم: الشرح» بيصير الاسم عريض). */
export function richText(value: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  for (const raw of arabicQuotes(value.trim()).split(/[\r\n]+/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("- ")) {
      const item = line.slice(2);
      const labelled = item.match(/^([^:]{2,60}):(.*)$/);
      const entry = labelled ? { label: labelled[1], text: labelled[2] } : { text: item };
      const last = blocks.at(-1);
      if (last?.type === "ul") last.items.push(entry);
      else blocks.push({ type: "ul", items: [entry] });
    } else if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3) });
    } else {
      blocks.push({ type: "p", text: line });
    }
  }
  return blocks;
}

/** وصف قصير للصفحة (للمحركات والمشاركة) من أول النص. */
export function excerpt(value: string, length = 160): string {
  const flat = value.replace(/\s+/g, " ").trim();
  return flat.length > length ? `${flat.slice(0, length - 1)}…` : flat;
}

/** رقم فيديو يوتيوب من أي شكل رابط. */
export function youtubeId(url: string | null | undefined): string | null {
  return url?.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/)?.[1] ?? null;
}
