// Dialog over the page. The browser keeps the focus inside it. Escape calls onCancel.
import { useEffect, useId, useRef } from "react";

export default function Modal({ title, actions, onCancel, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onCancel?.();
  }

  // Some browsers close a dialog on the second Escape even when the first was cancelled.
  function handleKeyDown(event) {
    if (event.key === "Escape") handleCancel(event);
  }

  return (
    <dialog
      ref={ref}
      className="modal-page"
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
    >
      <div className="mc-modal">
        <div className="mc-modal__head">
          <h2 id={titleId}>{title}</h2>
        </div>
        <div className="mc-modal__body">{children}</div>
        <div className="mc-modal__foot">{actions}</div>
      </div>
    </dialog>
  );
}
