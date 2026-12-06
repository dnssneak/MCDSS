// Panel on the right side of the page (AD-05, AD-19). "meta" is a line under the title, such as
// the patient ID or who added a record.
import { X } from "lucide-react";
import { useId } from "react";
import Dialog from "./Dialog.jsx";
import { SMALL_ICON } from "./iconProps.js";

export default function Drawer({ label, title, meta, actions, onClose, children }) {
  const titleId = useId();
  return (
    <Dialog className="drawer-page" titleId={titleId} onCancel={onClose}>
      <div className="drawer">
        <div className="drawer__head">
          <div className="grow">
            <span className="ov">{label}</span>
            <h2 id={titleId}>{title}</h2>
            {meta && <span className="cap drawer__meta">{meta}</span>}
          </div>
          <button
            className="mc-btn mc-btn--ghost mc-btn--icon"
            type="button"
            aria-label="Close"
            onClick={onClose}
          >
            <X {...SMALL_ICON} />
          </button>
        </div>
        <div className="drawer__body">{children}</div>
        <div className="drawer__foot">{actions}</div>
      </div>
    </Dialog>
  );
}
