// Field checks shared by the forms. Each returns an error message, or undefined if there is none.

// Letters, digits and . _ % + - before the @, no dot at either end or twice in a row, then a
// domain with an ending of 2 or more letters (DECISIONS.md, 9 Dec 2026). Must match
// _check_email() in backend/app/schemas/auth.py.
const EMAIL = new RegExp(
  "^(?!\\.)(?!.*\\.\\.)[A-Za-z0-9._%+-]+(?<!\\.)@" +
    "(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\\.)+[A-Za-z]{2,}$",
);

export function getEmailError(email) {
  return EMAIL.test(email.trim())
    ? undefined
    : "Enter a full email address, for example name@hospital.pk.";
}

// People's and patients' names: letters, spaces, full stops, hyphens and apostrophes, starting
// with a letter, with at least 2 letters (DECISIONS.md, 9 Dec 2026). Must match
// check_person_name() in backend/app/schemas/fields.py.
export function getNameError(name, emptyMessage) {
  const text = name.trim();
  if (!text) return emptyMessage;
  if (!/^[\p{L}\p{M} .'’-]+$/u.test(text)) {
    return "Use letters, spaces, full stops, hyphens and apostrophes only.";
  }
  if (!/^\p{L}/u.test(text)) return "Start the name with a letter.";
  if ((text.match(/\p{L}/gu) ?? []).length < 2) return "Enter at least 2 letters.";
  return undefined;
}

// Reasons and clinical notes may contain numbers, but not only numbers or symbols: at least 2
// letters (DECISIONS.md, 9 Dec 2026). Must match check_words() in backend/app/schemas/fields.py.
export const getWordsError = (text) =>
  text.trim() && (text.match(/\p{L}/gu) ?? []).length < 2
    ? "Write this in words, not only numbers or symbols."
    : undefined;

export const getReasonError = (reason) =>
  reason.trim() ? getWordsError(reason) : "Enter a reason.";

// Pakistani mobile numbers only: 03XXXXXXXXX, or 923XXXXXXXXX with or without "+". Can be empty.
// Must match normalise_phone() in backend/app/schemas/fields.py, which saves +923XXXXXXXXX.
export function getPhoneError(phone) {
  const text = phone.trim();
  return !text || /^03[0-9]{9}$/.test(text) || /^\+?923[0-9]{9}$/.test(text)
    ? undefined
    : "Enter a mobile number, for example 03001234567 or +923001234567.";
}

// LN- and 3 digits, for example LN-123. Trimmed and in capitals first, as the API does.
// Must match _check_license() in backend/app/schemas/fields.py.
export function getLicenseError(licenseNumber) {
  return /^LN-[0-9]{3}$/.test(licenseNumber.trim().toUpperCase())
    ? undefined
    : "Enter LN- and 3 digits, for example LN-123.";
}

export const getMatchError = (password, confirmation, message = "Passwords do not match.") =>
  confirmation && password === confirmation ? undefined : message;
