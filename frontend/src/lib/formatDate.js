// Dates as "27 Nov 2026" and times as "14:05" (docs/design/design-guidelines.md).
const getName = (date, options) => new Intl.DateTimeFormat("en-US", options).format(date);
const pad = (number) => String(number).padStart(2, "0");

export const formatDate = (date) =>
  `${date.getDate()} ${getName(date, { month: "short" })} ${date.getFullYear()}`;

export const formatDateTime = (date) =>
  `${formatDate(date)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const formatLongDate = (date) =>
  `${getName(date, { weekday: "long" })}, ${formatDate(date)}`;
