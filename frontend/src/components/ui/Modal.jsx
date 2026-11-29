// Centred dialog with a title, text and buttons. Escape calls onCancel.
import { useId } from "react";
import Dialog from "./Dialog.jsx";

export default function Modal({ title, actions, onCancel, children }) {
  const titleId = useId();
  return (
    <Dialog className="modal-page" titleId={titleId} onCancel={onCancel}>
      <div className="mc-modal">
        <div className="mc-modal__head">
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className="mc-modal__body">{children}</div>
        <div className="mc-modal__foot">{actions}</div>
      </div>
    </Dialog>
  );
}
