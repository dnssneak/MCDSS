// Label, text area and error message. "note" sits after the label, such as "(required)".
export default function TextAreaField({ id, label, note, error, rows = 3, ...inputProps }) {
  return (
    <div className="mc-field">
      <label className="mc-label" htmlFor={id}>
        {label}
        {note}
      </label>
      <textarea
        className="mc-textarea"
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {error && (
        <span className="mc-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
