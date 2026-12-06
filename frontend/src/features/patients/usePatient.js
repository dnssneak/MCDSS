// Loads one patient for the patient page (PT-08) and Edit patient (PT-17). `name` is for GL-13:
// the name passed by the link, or the patient ID.
import { useCallback } from "react";
import { useLocation } from "react-router";
import { getPatient } from "../../api/patients.js";
import useLoad from "../../hooks/useLoad.js";

export default function usePatient(displayId) {
  const load = useCallback(() => getPatient(displayId), [displayId]);
  const result = useLoad(load, { isPage: true });
  const name = useLocation().state?.patientName ?? displayId;
  const status = result.error?.status;
  return { ...result, name, notFound: status === 404, denied: status === 403 };
}
