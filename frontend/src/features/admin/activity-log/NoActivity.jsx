// AD-24, or a plain empty message when there are no filters.
import { Clock } from "lucide-react";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import { formatDate, fromDateInput } from "../../../lib/formatDate.js";

// For example "between 20 Nov and 27 Nov 2026". The year is shown once if it is the same.
function describeRange({ from, to }) {
  const end = to && formatDate(fromDateInput(to));
  const start = from && formatDate(fromDateInput(from));
  if (start && end) {
    const sameYear = from.slice(0, 4) === to.slice(0, 4);
    return ` between ${sameYear ? start.slice(0, -5) : start} and ${end}`;
  }
  if (start) return ` since ${start}`;
  return end ? ` up to ${end}` : "";
}

export default function NoActivity({ filters, users, onClear }) {
  if (!Object.values(filters).some(Boolean)) {
    return (
      <EmptyState icon={Clock} title="No activity yet">
        Logged actions appear here.
      </EmptyState>
    );
  }
  const user = users?.find((option) => option.user_id === filters.user);
  const subject = user ? `${user.full_name} has` : "There are";
  const actions = filters.action ? "no matching actions" : "no recorded actions";
  return (
    <EmptyState
      icon={Clock}
      title={filters.from || filters.to ? "No activity in this range" : "No activity found"}
      action={{ label: "Clear filters", onClick: onClear }}
    >
      {`${subject} ${actions}${describeRange(filters)}.`}
    </EmptyState>
  );
}
