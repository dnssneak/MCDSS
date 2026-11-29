// Required reason for a decision. The label says who will see it.
import { useId } from "react";

export default function ReasonField({ audience, rows, value, error, disabled, onChange }) {
  const id = useId();
  return (
    <div className="mc-field">
      <label className="mc-label" htmlFor={id}>
        Reason <span className="req">{`(shown to the ${audience})`}</span>
      </label>
      <textarea
        className="mc-textarea"
        id={id}
        rows={rows}
        maxLength={500}
        value={value}
        disabled={disabled}
        required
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
