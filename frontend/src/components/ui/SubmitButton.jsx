// Submit button that shows a spinner while the form is being sent.
export default function SubmitButton({ busy, busyLabel, large = false, children }) {
  const size = large ? " mc-btn--lg mc-btn--block" : "";
  return (
    <button className={`mc-btn mc-btn--primary${size}`} type="submit" aria-busy={busy || undefined}>
      {busy && <span className="mc-spinner" aria-hidden="true" />}
      {busy ? busyLabel : children}
    </button>
  );
}
