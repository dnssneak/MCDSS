// Loads a patient's chest X-rays, for the Chest X-rays and Overview tabs. Without "View chest
// X-rays" nothing is loaded, and the API would refuse it anyway (403).
import { useCallback } from "react";
import { getChestXrays } from "../../api/chestXrays.js";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import useLoad from "../../hooks/useLoad.js";

export default function useXrays(patient) {
  const { user } = useAuth();
  const canView = can(user, "VIEW_CHEST_XRAYS");
  const { display_id: displayId } = patient;
  const load = useCallback(
    () => (canView ? getChestXrays(displayId) : Promise.resolve([])),
    [canView, displayId],
  );
  return { ...useLoad(load), canView, canUpload: can(user, "UPLOAD_CHEST_XRAYS") };
}
