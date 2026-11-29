// Number of pending registrations, shared by the Head Radiologist's sidebar and pages.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { getDashboard } from "../api/dashboard.js";
import { isHead } from "./roles.js";
import useAuth from "./useAuth.js";

const AdminCountsContext = createContext(null);

export const useAdminCounts = () => useContext(AdminCountsContext);

export function AdminCountsProvider({ children }) {
  const head = isHead(useAuth().user);
  const { pathname } = useLocation();
  const [pendingRegistrations, setPendingRegistrations] = useState(0);

  const refreshCounts = useCallback(async () => {
    if (!head) return;
    try {
      const dashboard = await getDashboard();
      setPendingRegistrations(dashboard.pending_registrations);
    } catch {
      // Keeps the last number. The page shows its own error if the API cannot be reached.
    }
  }, [head]);

  // Also refreshes each time the Head Radiologist opens another page.
  useEffect(() => {
    refreshCounts();
  }, [refreshCounts, pathname]);

  const value = useMemo(
    () => ({ pendingRegistrations, refreshCounts }),
    [pendingRegistrations, refreshCounts],
  );
  return <AdminCountsContext value={value}>{children}</AdminCountsContext>;
}
