// Message box. The title is optional. Only problems interrupt screen readers.
import { CircleAlert } from "lucide-react";
import { SMALL_ICON } from "./iconProps.js";

export default function Alert({
  tone = "error",
  icon: Icon = CircleAlert,
  iconProps = SMALL_ICON,
  title,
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
    </div>
  );
}
