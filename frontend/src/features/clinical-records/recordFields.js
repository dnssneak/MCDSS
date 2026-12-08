// The clinical record's fields, checks (CL-04) and how values are shown (CL-01, CL-06). Must match
// ClinicalRecordIn in backend/app/schemas/clinical_record.py (D9, D10 in DECISIONS.md).
import { getWordsError } from "../../lib/validators.js";

export const SMOKING_STATUSES = ["Never smoked", "Former smoker", "Current smoker", "Unknown"];
export const MAX_TEXT = 2000;

// "fixed" values always show their decimal, for example "38.0 °C".
export const VITALS = [
  {
    name: "temperature",
    label: "Temperature",
    unit: "°C",
    decimals: 1,
    fixed: true,
    low: 30,
    high: 45,
    message: "Enter a temperature between 30.0 and 45.0 °C.",
  },
  {
    name: "heart_rate",
    label: "Heart rate",
    unit: "bpm",
    decimals: 0,
    low: 20,
    high: 250,
    message: "Enter a heart rate between 20 and 250 bpm.",
  },
  {
    name: "blood_pressure",
    label: "Blood pressure",
    unit: "mmHg",
  },
  {
    name: "respiratory_rate",
    label: "Respiratory rate",
    unit: "/min",
    decimals: 0,
    low: 4,
    high: 60,
    message: "Enter a respiratory rate between 4 and 60 /min.",
  },
  {
    name: "spo2",
    label: "SpO₂",
    unit: "%",
    decimals: 0,
    low: 50,
    high: 100,
    message: "SpO₂ must be between 50 and 100 %.",
  },
];

export const LABS = [
  {
    name: "wbc",
    label: "WBC",
    unit: "×10⁹/L",
    decimals: 1,
    fixed: true,
    low: 0.1,
    high: 100,
    message: "Enter a WBC between 0.1 and 100.0 ×10⁹/L.",
  },
  {
    name: "crp",
    label: "CRP",
    unit: "mg/L",
    decimals: 1,
    low: 0,
    high: 500,
    message: "Enter a CRP between 0 and 500 mg/L.",
  },
];

export const EMPTY_RECORD = {
  symptoms: "",
  ...Object.fromEntries([...VITALS, ...LABS].map(({ name }) => [name, ""])),
  smoking_status: "",
  other_results: "",
  medical_history: "",
};

function checkNumber(value, { decimals, low, high, message }) {
  const text = value.trim();
  const pattern = decimals ? new RegExp(`^[0-9]+(\.[0-9]{1,${decimals}})?$`) : /^[0-9]+$/;
  return pattern.test(text) && Number(text) >= low && Number(text) <= high ? undefined : message;
}

function checkBloodPressure(value) {
  const match = /^([0-9]{2,3})\s*\/\s*([0-9]{2,3})$/.exec(value.trim());
  if (!match) return "Write blood pressure as systolic/diastolic, for example 118/76.";
  const [systolic, diastolic] = [Number(match[1]), Number(match[2])];
  const ok = systolic >= 50 && systolic <= 260 && diastolic >= 20 && diastolic <= 160;
  return ok && systolic > diastolic
    ? undefined
    : "Systolic must be 50 to 260 and diastolic 20 to 160 mmHg, with systolic higher.";
}

function checkText(value, missing) {
  if (!value.trim()) return missing;
  if (value.trim().length > MAX_TEXT) return `Use up to ${MAX_TEXT} characters.`;
  return getWordsError(value);
}

export function validateRecord(values) {
  const errors = {
    symptoms: checkText(values.symptoms, "Enter the presenting symptoms."),
    smoking_status: values.smoking_status ? undefined : "Choose a smoking status.",
    other_results: checkText(values.other_results),
    medical_history: checkText(values.medical_history),
    blood_pressure: checkBloodPressure(values.blood_pressure),
  };
  for (const field of VITALS.filter(({ message }) => message)) {
    errors[field.name] = checkNumber(values[field.name], field);
  }
  for (const field of LABS) {
    const value = values[field.name];
    errors[field.name] = value.trim() ? checkNumber(value, field) : undefined;
  }
  return errors;
}

// A saved record as form values, for editing.
const toText = (value) => (value == null ? "" : String(value));

export const toFormValues = (record) =>
  Object.fromEntries(Object.keys(EMPTY_RECORD).map((name) => [name, toText(record[name])]));

// For example "38.6 °C". "withUnit" is off for blood pressure in the CL-01 table.
export function formatValue({ unit, fixed }, value, withUnit = true) {
  if (value == null) return "—";
  const number = fixed ? Number(value).toFixed(1) : String(value);
  return withUnit ? `${number} ${unit}` : number;
}
