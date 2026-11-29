// Label, input and error message, with an optional icon and show-password button.
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { SMALL_ICON } from "./iconProps.js";

export default function TextField({
  id,
  label,
  labelAction,
  icon: Icon,
  revealable = false,
  type = "text",
  error,
  errorAction,
  children,
  ...inputProps
}) {
  const [revealed, setRevealed] = useState(false);
  const RevealIcon = revealed ? EyeOff : Eye;
  const labelElement = (
    <label className="mc-label" htmlFor={id}>
      {label}
    </label>
  );
  const input = (
    <input
      className="mc-input"
      id={id}
      type={revealed ? "text" : type}
      aria-invalid={error ? true : undefined}
      aria-describedby={typeof error === "string" ? `${id}-error` : undefined}
      {...inputProps}
    />
  );

  return (
    <div className="mc-field">
      {labelAction ? (
        <div className="between">
          {labelElement}
          {labelAction}
        </div>
      ) : (
        labelElement
      )}
      {Icon ? (
        <div className="mc-input-icon">
          <Icon {...SMALL_ICON} />
          {input}
          {revealable && (
            <button
              className="mc-btn mc-btn--ghost mc-btn--icon reveal"
              type="button"
              aria-label={revealed ? "Hide password" : "Show password"}
              onClick={() => setRevealed(!revealed)}
            >
              <RevealIcon {...SMALL_ICON} />
            </button>
          )}
        </div>
      ) : (
        input
      )}
      {children}
      {typeof error === "string" && (
        <span className="mc-error" id={`${id}-error`}>
          {error}
        </span>
      )}
      {error && errorAction}
    </div>
  );
}
