// Field checks shared by the forms. Each returns an error message, or undefined if there is none.
export function getEmailError(email) {
  return /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(email.trim())
    ? undefined
    : "Enter a full email address, for example name@hospital.pk.";
}

export const getMatchError = (password, confirmation, message = "Passwords do not match.") =>
  confirmation && password === confirmation ? undefined : message;
