// The CL-03 form: symptoms, vital signs with units, smoking status, lab results and medical
// history. Shared by Add and Edit clinical record (D21 in DECISIONS.md).
import TextAreaField from "../../components/ui/TextAreaField.jsx";
import UnitField from "../../components/ui/UnitField.jsx";
import { LABS, MAX_TEXT, SMOKING_STATUSES, VITALS } from "./recordFields.js";

function getInputMode({ name, decimals }) {
  if (name === "blood_pressure") return "text";
  return decimals ? "decimal" : "numeric";
}

// "children" (the CL-04 summary) goes above the first fieldset.
export default function RecordFields({ field, children }) {
  const smoking = field("smoking_status");
  const unitField = (definition) => (
    <UnitField
      key={definition.name}
      {...field(definition.name)}
      label={definition.label}
      unit={definition.unit}
      inputMode={getInputMode(definition)}
      autoComplete="off"
    />
  );

  return (
    <div className="mc-card__body stack-6">
      {children}
      <fieldset className="mc-fieldset">
        <legend>Symptoms</legend>
        <TextAreaField {...field("symptoms")} label="Presenting symptoms" maxLength={MAX_TEXT} />
      </fieldset>
      <fieldset className="mc-fieldset">
        <legend>Vital signs</legend>
        <div className="cols3 vitals-grid">{VITALS.map(unitField)}</div>
      </fieldset>
      <fieldset
        className="mc-fieldset"
        aria-describedby={smoking.error ? "smoking_status-error" : undefined}
      >
        <legend>Smoking status</legend>
        <div className="mc-row choices">
          {SMOKING_STATUSES.map((option) => (
            <label className="mc-check" key={option}>
              <input
                type="radio"
                name="smoking_status"
                value={option}
                checked={smoking.value === option}
                disabled={smoking.disabled}
                aria-invalid={smoking.error ? true : undefined}
                onChange={smoking.onChange}
              />
              {option}
            </label>
          ))}
        </div>
        {smoking.error && (
          <span className="mc-error" id="smoking_status-error">
            {smoking.error}
          </span>
        )}
      </fieldset>
      <fieldset className="mc-fieldset">
        <legend>
          Lab results <span className="legend-note">(if available)</span>
        </legend>
        <div className="mc-form-grid">{LABS.map(unitField)}</div>
        <TextAreaField
          {...field("other_results")}
          label="Other results"
          rows={3}
          maxLength={MAX_TEXT}
          placeholder="For example: sputum culture pending"
        />
      </fieldset>
      <fieldset className="mc-fieldset">
        <legend>Medical history</legend>
        <TextAreaField
          {...field("medical_history")}
          label="Relevant history"
          maxLength={MAX_TEXT}
        />
      </fieldset>
    </div>
  );
}
