// Password rules and strength. The rules must match backend/app/core/security.py.
export const PASSWORD_RULES = [
  { label: "At least 10 characters", tip: "Add more characters", test: (p) => [...p].length >= 10 },
  {
    label: "Upper and lower case",
    tip: "Use upper and lower case",
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { label: "A number", tip: "Add a number", test: (p) => /[0-9]/.test(p) },
  { label: "A symbol", tip: "Add a symbol", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

export const meetsEveryRule = (password) => PASSWORD_RULES.every((rule) => rule.test(password));

// Filled bars, their colour class and the text under them.
export function getStrength(password) {
  const missing = PASSWORD_RULES.filter((rule) => !rule.test(password));
  const met = PASSWORD_RULES.length - missing.length;
  if (!password) return { bars: 0, tone: "", text: "" };
  if (met <= 1) return { bars: 1, tone: "low", text: "Strength: weak." };
  if (met === 2) return { bars: 2, tone: "mid", text: "Strength: fair." };
  // Decision: green bars and "Good" when one rule is missing, on every screen (DECISIONS.md).
  if (met === 3) return { bars: 3, tone: "on", text: `Good. ${missing[0].tip} to make it strong.` };
  return { bars: 4, tone: "on", text: "Strength: strong." };
}

function getMissingCase(password) {
  if (/[a-z]/.test(password)) return "upper case";
  return /[A-Z]/.test(password) ? "lower case" : "upper and lower case";
}

// AU-15: "Your password needs 3 more rules: length, upper case and a symbol."
export function getPasswordError(password) {
  const names = ["length", getMissingCase(password), "a number", "a symbol"];
  const missing = names.filter((_, index) => !PASSWORD_RULES[index].test(password));
  if (missing.length === 0) return undefined;
  const last = missing.at(-1);
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(", ")} and ${last}` : last;
  return `Your password needs ${missing.length} more ${missing.length > 1 ? "rules" : "rule"}: ${list}.`;
}
