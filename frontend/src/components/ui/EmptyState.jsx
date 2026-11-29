// Shown instead of a table when there is nothing to list.
import { MEDIUM_ICON } from "./iconProps.js";

export default function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="mc-empty">
      <Icon {...MEDIUM_ICON} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
