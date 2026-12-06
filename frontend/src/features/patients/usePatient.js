// Loads one patient for the patient page (PT-08) and Edit patient (PT-17).
import { useCallback } from "react";
import { getPatient } from "../../api/patients.js";
import useLoad from "../../hooks/useLoad.js";

export default function usePatient(displayId) {
  const load = useCallback(() => getPatient(displayId), [displayId]);
  const result = useLoad(load, { isPage: true });
  const status = result.error?.status;
  return { ...result, notFound: status === 404, denied: status === 403 };
}
