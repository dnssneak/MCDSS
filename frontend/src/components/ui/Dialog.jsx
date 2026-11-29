// Opens over the page. The browser keeps the focus inside it. Escape calls onCancel, and so
// does a click outside if closeOnBackdrop is set. Use label only if there is no visible title.
import { useLayoutEffect, useRef } from "react";

export default function Dialog({
  className,
  titleId,
  label,
  closeOnBackdrop = false,
  onCancel,
  children,
}) {
  const ref = useRef(null);

  // A layout effect closes it before it is removed, so the browser can return the focus.
  useLayoutEffect(() => {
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

  function handleClick(event) {
    if (closeOnBackdrop && event.target === ref.current) onCancel?.();
  }

  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={titleId}
      aria-label={label}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
    >
      {children}
    </dialog>
  );
}
