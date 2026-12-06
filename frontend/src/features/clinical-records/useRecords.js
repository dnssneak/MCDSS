// Loads a patient's clinical records, for the Clinical records and Overview tabs. Without "View
// clinical records" nothing is loaded, and the API would refuse it anyway (403).
import { useCallback } from "react";
import { getClinicalRecords } from "../../api/clinicalRecords.js";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import useLoad from "../../hooks/useLoad.js";

export default function useRecords(patient) {
  const { user } = useAuth();
  const canView = can(user, "VIEW_CLINICAL_RECORDS");
  const { display_id: displayId } = patient;
  const load = useCallback(
    () => (canView ? getClinicalRecords(displayId) : Promise.resolve([])),
    [canView, displayId],
  );
  return { ...useLoad(load), canView, canAdd: can(user, "ADD_CLINICAL_RECORDS") };
}
