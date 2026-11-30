// Splits a reply into paragraphs ("p"), numbered steps ("ol") and bullet points ("ul").
// "start" is the position of the group's first line.
function readLine(line) {
  const [, number, bullet, text] = line.match(/^(\d+[.)]\s+)?([-*•]\s+)?(.*)$/);
  if (number) return { type: "ol", text: `${bullet ?? ""}${text}` };
  return { type: bullet ? "ul" : "p", text };
}

export function groupLines(reply) {
  const groups = [];
  reply
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line, start) => {
      const { type, text } = readLine(line);
      const last = groups.at(-1);
      if (type !== "p" && last?.type === type) last.lines.push(text);
      else groups.push({ type, start, lines: [text] });
    });
  return groups;
}
