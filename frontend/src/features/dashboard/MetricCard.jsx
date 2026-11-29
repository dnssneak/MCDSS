// A number on the dashboard. The text below it is a link when "to" is set.
import { Link } from "react-router";

export default function MetricCard({ label, value, note, to }) {
  return (
    <div className="mc-card mc-metric">
      <span className="k">{label}</span>
      <span className="v">{value}</span>
      {to ? (
        <Link className="s" to={to}>
          {note}
        </Link>
      ) : (
        <span className="s">{note}</span>
      )}
    </div>
  );
}
