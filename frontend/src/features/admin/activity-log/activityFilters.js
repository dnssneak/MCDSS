// Activity log filters. The names match the API, and an empty value means "all".
import { toDateInput } from "../../../lib/formatDate.js";

export const NO_FILTERS = { user: "", action: "", from: "", to: "" };

// Starts with the last 7 days, as on AD-23.
export function getStartFilters(user) {
  const today = new Date();
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
  return { ...NO_FILTERS, user: user ?? "", from: toDateInput(from), to: toDateInput(today) };
}

export const hasWrongDates = ({ from, to }) => Boolean(from && to && from > to);
