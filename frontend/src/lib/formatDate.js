// Dates as "27 Nov 2026" and times as "14:05" (docs/design/design-guidelines.md).
const getName = (date, options) => new Intl.DateTimeFormat("en-US", options).format(date);
const pad = (number) => String(number).padStart(2, "0");

export const formatDate = (date) =>
  `${date.getDate()} ${getName(date, { month: "short" })} ${date.getFullYear()}`;

const formatTime = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const formatDateTime = (date, separator = ", ") =>
  `${formatDate(date)}${separator}${formatTime(date)}`;

// For example "27 Nov".
export const formatShortDate = (date) => `${date.getDate()} ${getName(date, { month: "short" })}`;

// For example "27 Nov 14:05".
export const formatShortDateTime = (date, separator = " ") =>
  `${formatShortDate(date)}${separator}${formatTime(date)}`;

// The time if it was today, otherwise the date. The year is added if it was not this year.
export function formatRecent(date) {
  const today = new Date();
  if (formatDate(date) === formatDate(today)) return formatTime(date);
  return date.getFullYear() === today.getFullYear() ? formatShortDate(date) : formatDate(date);
}

export const formatLongDate = (date) =>
  `${getName(date, { weekday: "long" })}, ${formatDate(date)}`;

// Date fields use "2026-11-27". Both functions use the user's own time zone.
export const toDateInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromDateInput = (value) => new Date(`${value}T00:00`);
