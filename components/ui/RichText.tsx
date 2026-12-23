import { richText } from "@/lib/text";

// نص طويل من قاعدة البيانات: فقرات وعناوين وقوائم (قواعده بـ lib/text.ts)
export function RichText({ value }: { value: string }) {
  return richText(value).map((block, i) => {
    if (block.type === "h2") return <h2 key={i}>{block.text}</h2>;
    if (block.type === "p") return <p key={i}>{block.text}</p>;
    return (
      <ul key={i}>
        {block.items.map((item, j) => (
          <li key={j}>
            {item.label && <strong>{item.label}:</strong>}
            {item.text}
          </li>
        ))}
      </ul>
    );
  });
}

/** نص بأسطر: كل سطر جديد بيصير <br>. */
export function Lines({ value }: { value: string }) {
  return value.split(/\r?\n/).map((line, i) => (
    <span key={i}>
      {i > 0 && <br />}
      {line}
    </span>
  ));
}
