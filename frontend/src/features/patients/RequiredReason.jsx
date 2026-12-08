// "Reason (required)" in a request for the Head Radiologist (PT-11, XR-16).
import { useId } from "react";

export default function RequiredReason({ value, error, disabled, onChange }) {
  const id = useId();
  return (
    <div className="mc-field">
      <label className="mc-label" htmlFor={id}>
        Reason <span className="req">(required)</span>
      </label>
      <textarea
        className="mc-textarea"
        id={id}
        rows={3}
        maxLength={500}
        value={value}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <span className="mc-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
