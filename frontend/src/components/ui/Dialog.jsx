// Opens over the page. The browser keeps the focus inside it. Escape calls onCancel.
import { useEffect, useRef } from "react";

export default function Dialog({ className, titleId, onCancel, children }) {
  const ref = useRef(null);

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
      className={className}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
    >
      {children}
    </dialog>
  );
}
