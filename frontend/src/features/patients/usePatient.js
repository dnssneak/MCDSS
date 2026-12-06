// Loads one patient for the patient page (PT-08) and the pages that work on a patient. `name` is
// for GL-13: the name passed by the link, or the patient ID. With `view` (the patient page only),
// the first load is logged as "Viewed patient"; reloads, for example after a request, are not.
import { useCallback, useRef } from "react";
import { useLocation } from "react-router";
import { getPatient } from "../../api/patients.js";
import useLoad from "../../hooks/useLoad.js";

export default function usePatient(displayId, { view = false } = {}) {
  const viewed = useRef(null);
  const load = useCallback(() => {
    const first = view && viewed.current !== displayId;
    viewed.current = displayId;
    return getPatient(displayId, { view: first });
  }, [displayId, view]);
  const result = useLoad(load, { isPage: true });
  const name = useLocation().state?.patientName ?? displayId;
  const status = result.error?.status;
  return { ...result, name, notFound: status === 404, denied: status === 403 };
}
