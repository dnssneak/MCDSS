// Numbers of pending registrations and change requests, shared by the Head Radiologist's
// sidebar and pages.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { getDashboard } from "../api/dashboard.js";
import { isHead } from "./roles.js";
import useAuth from "./useAuth.js";

const AdminCountsContext = createContext(null);

const NONE = { pendingRegistrations: 0, pendingRequests: 0 };

export const useAdminCounts = () => useContext(AdminCountsContext);

export function AdminCountsProvider({ children }) {
  const head = isHead(useAuth().user);
  const { pathname } = useLocation();
  const [counts, setCounts] = useState(NONE);

  const refreshCounts = useCallback(async () => {
    if (!head) return;
    try {
      const { admin } = await getDashboard();
      setCounts({
        pendingRegistrations: admin.pending_registrations,
        pendingRequests: admin.pending_requests,
      });
    } catch {
      // Keeps the last numbers. The page shows its own error if the API cannot be reached.
    }
  }, [head]);

  // Also refreshes each time the Head Radiologist opens another page.
  useEffect(() => {
    refreshCounts();
  }, [refreshCounts, pathname]);

  const value = useMemo(() => ({ ...counts, refreshCounts }), [counts, refreshCounts]);
  return <AdminCountsContext value={value}>{children}</AdminCountsContext>;
}
