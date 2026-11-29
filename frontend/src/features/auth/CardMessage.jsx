// Icon, heading and text in place of a form (AU-11, AU-13, AU-16, AU-17).
import { MEDIUM_ICON } from "../../components/ui/iconProps.js";

export default function CardMessage({ tone, icon: Icon, title, compact = false, children }) {
  return (
    <div className={compact ? "msg msg--compact" : "msg"}>
      <span className={`icon-box icon-box--${tone}`}>
        <Icon {...MEDIUM_ICON} />
      </span>
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
