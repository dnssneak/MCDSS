// Name, age and gender, shared by Add patient (PT-04, PT-05) and Edit patient (PT-17).
import TextField from "../../components/ui/TextField.jsx";
import { MAX_AGE, MAX_NAME_LENGTH } from "./validatePatient.js";

const GENDERS = ["Female", "Male", "Other"];

export default function PatientFields({ field }) {
  const gender = field("gender");
  return (
    <div className="mc-card__body stack-4">
      <TextField
        {...field("patient_name")}
        label="Patient name"
        autoComplete="off"
        maxLength={MAX_NAME_LENGTH}
      />
      <div className="mc-form-grid">
        <AgeField {...field("age")} />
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
          {gender.error && (
            <span className="mc-error" id="gender-error">
              {gender.error}
            </span>
          )}
        </fieldset>
      </div>
    </div>
  );
}

function AgeField({ id, error, ...inputProps }) {
  return (
    <div className="mc-field">
      <label className="mc-label" htmlFor={id}>
        Age
      </label>
      <div className="mc-affix">
        <input
          className="mc-input"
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
      {error && (
        <span className="mc-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
