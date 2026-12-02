// Field checks shared by the forms. Each returns an error message, or undefined if there is none.
export function getEmailError(email) {
  return /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(email.trim())
    ? undefined
    : "Enter a full email address, for example name@hospital.pk.";
}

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
