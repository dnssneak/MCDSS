// Name, age and gender, shared by Add patient (PT-04, PT-05), Edit patient (PT-17) and Request
// update (PT-10). With "original", a changed field is tinted and says what it was.
import TextField from "../../components/ui/TextField.jsx";
import { MAX_AGE, MAX_NAME_LENGTH } from "./validatePatient.js";

const GENDERS = ["Female", "Male", "Other"];

function getChange(original, name, value) {
  if (!original || String(original[name]) === String(value).trim()) {
    return { className: "mc-input" };
  }
  return {
    className: "mc-input is-changed",
    hint: <span className="mc-help">{`Changed from ${original[name]}`}</span>,
  };
}

export default function PatientFields({ field, original, children }) {
  const gender = field("gender");
  const name = field("patient_name");
  const age = field("age");
  const nameChange = getChange(original, "patient_name", name.value);
  const ageChange = getChange(original, "age", age.value);
  return (
    <div className="mc-card__body stack-4">
      <TextField
        {...name}
        className={nameChange.className}
        label="Patient name"
        autoComplete="off"
        maxLength={MAX_NAME_LENGTH}
      >
        {nameChange.hint}
      </TextField>
      <div className="mc-form-grid">
        <AgeField {...age} className={ageChange.className} hint={ageChange.hint} />
        <fieldset
          className="mc-fieldset choice-field"
          aria-describedby={gender.error ? "gender-error" : undefined}
        >
          <legend className="mc-label">Gender</legend>
          <div className="mc-row">
            {GENDERS.map((option) => (
              <label className="mc-check" key={option}>
                <input
                  type="radio"
                  name="gender"
                  value={option}
                  checked={gender.value === option}
                  disabled={gender.disabled}
                  aria-invalid={gender.error ? true : undefined}
                  onChange={gender.onChange}
                />
                {option}
              </label>
            ))}
          </div>
          {getChange(original, "gender", gender.value).hint}
          {gender.error && (
            <span className="mc-error" id="gender-error">
              {gender.error}
            </span>
          )}
        </fieldset>
      </div>
      {children}
    </div>
  );
}

function AgeField({ id, error, hint, className = "mc-input", ...inputProps }) {
  return (
    <div className="mc-field">
      <label className="mc-label" htmlFor={id}>
        Age
      </label>
      <div className="mc-affix">
        <input
          className={className}
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_AGE}
          step={1}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        <span className="unit">years</span>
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
