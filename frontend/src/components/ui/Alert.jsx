// Message box at the top of a form.
import { CircleAlert } from "lucide-react";
import { SMALL_ICON } from "./iconProps.js";

export default function Alert({ tone = "error", icon: Icon = CircleAlert, title, children }) {
  return (
    <div className={`mc-alert mc-alert--${tone}`} role="alert">
      <Icon {...SMALL_ICON} />
      <div>
        <strong>{title}</strong>
        {children && <p>{children}</p>}
      </div>
    </div>
  );
}
