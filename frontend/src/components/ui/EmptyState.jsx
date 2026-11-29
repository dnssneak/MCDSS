// Shown instead of a table when there is nothing to list. The button or link is optional.
import { MEDIUM_ICON } from "./iconProps.js";

export default function EmptyState({ icon: Icon, title, action, link, children }) {
  return (
    <div className="mc-empty">
      <Icon {...MEDIUM_ICON} />
      <h3>{title}</h3>
      <p>{children}</p>
      {action && (
        <button
          className="mc-btn mc-btn--secondary mc-btn--sm"
          type="button"
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
      {link}
    </div>
  );
}
