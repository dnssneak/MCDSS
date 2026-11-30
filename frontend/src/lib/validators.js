// Field checks shared by the forms. Each returns an error message, or undefined if there is none.
export function getEmailError(email) {
  return /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(email.trim())
    ? undefined
    : "Enter a full email address, for example name@hospital.pk.";
}

// Can be empty. Must match _check_phone() in backend/app/schemas/fields.py.
export function getPhoneError(phone) {
  const text = phone.trim();
  const { length } = text.replace(/[^0-9]/g, "");
  return !text || (/^\+?[0-9 -]+$/.test(text) && length >= 7 && length <= 15)
    ? undefined
    : "Enter 7 to 15 digits, for example 0300 1234567.";
}

export const getMatchError = (password, confirmation, message = "Passwords do not match.") =>
  confirmation && password === confirmation ? undefined : message;
