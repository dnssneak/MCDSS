// Message box. The title is optional, and so is the dismiss button. Only problems interrupt
// screen readers.
import { CircleAlert, X } from "lucide-react";
import { SMALL_ICON } from "./iconProps.js";

export default function Alert({
  tone = "error",
  icon: Icon = CircleAlert,
  iconProps = SMALL_ICON,
  title,
  onDismiss,
  children,
}) {
  const quiet = tone === "info" || tone === "success";
  return (
    <div className={`mc-alert mc-alert--${tone}`} role={quiet ? undefined : "alert"}>
      <Icon {...iconProps} />
      <div>
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
      </div>
      {onDismiss && (
        <button
          className="mc-btn mc-btn--ghost mc-btn--icon mc-btn--sm mc-alert__dismiss"
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
        >
          <X {...SMALL_ICON} />
        </button>
      )}
    </div>
  );
}
