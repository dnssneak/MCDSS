// Checks the patient form (PT-05). Must match PatientIn in backend/app/schemas/patient.py.
import { getNameError } from "../../lib/validators.js";

export const MAX_AGE = 120;
export const MAX_NAME_LENGTH = 100;

export const EMPTY_PATIENT = { patient_name: "", age: "", gender: "" };

export function validatePatient({ patient_name: name, age, gender }) {
  const ageText = String(age).trim();
  return {
    patient_name: getNameError(name, "Enter the patient's name."),
    age:
      /^[0-9]+$/.test(ageText) && Number(ageText) <= MAX_AGE
        ? undefined
        : `Age must be between 0 and ${MAX_AGE} years.`,
    gender: gender ? undefined : "Choose a gender.",
  };
}

// What the API expects: the age as a number.
export const toPatientDetails = (values) => ({ ...values, age: Number(values.age) });
