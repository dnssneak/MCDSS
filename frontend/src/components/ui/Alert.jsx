// Message box. The title is optional.
import { CircleAlert } from "lucide-react";
import { SMALL_ICON } from "./iconProps.js";

export default function Alert({ tone = "error", icon: Icon = CircleAlert, title, children }) {
  return (
    <div className={`mc-alert mc-alert--${tone}`} role={tone === "info" ? undefined : "alert"}>
      <Icon {...SMALL_ICON} />
      <div>
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
      </div>
    </div>
  );
}
