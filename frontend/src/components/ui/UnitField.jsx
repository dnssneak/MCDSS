// Label, input with its unit inside (for example "°C" or "years"), and error message.
export default function UnitField({
  id,
  label,
  unit,
  error,
  hint,
  className = "mc-input",
  ...inputProps
}) {
  return (
    <div className="mc-field">
      <label className="mc-label" htmlFor={id}>
        {label}
      </label>
      <div className="mc-affix">
        <input
          className={className}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        <span className="unit">{unit}</span>
      </div>
      {hint}
      {error && (
        <span className="mc-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
