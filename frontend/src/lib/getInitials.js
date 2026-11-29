// "Dr Sana Malik" becomes "SM".
export function getInitials(fullName) {
  const names = fullName.replace(/^dr\.?\s+/i, "").split(/\s+/);
  const letters = names.length > 1 ? [names[0], names.at(-1)] : names;
  return letters.map((name) => name.charAt(0).toUpperCase()).join("");
}
