// Shows a plain text reply as paragraphs and lists (CH-04). It is never treated as HTML.
import { groupLines } from "./groupLines.js";

export default function ReplyText({ text }) {
  return groupLines(text).map(({ type: Tag, start, lines }) =>
    Tag === "p" ? (
      <p key={start}>{lines[0]}</p>
    ) : (
      <Tag key={start}>
        {lines.map((line, index) => (
          // The text never changes, so the position is a safe key.
          <li key={index}>{line}</li>
        ))}
      </Tag>
    ),
  );
}
