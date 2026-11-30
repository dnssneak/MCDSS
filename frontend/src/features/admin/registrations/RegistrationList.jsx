// One tab of registration requests (AD-03, AD-04), and the panel that opens from it. The
// open request is in the URL, so the dashboard can link straight to it.
import { UserCheck } from "lucide-react";
import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { getRegistrations } from "../../../api/registrations.js";
import { useAdminCounts } from "../../../auth/AdminCounts.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import LoadError from "../../../components/ui/LoadError.jsx";
import StillLoading from "../../../components/ui/StillLoading.jsx";
import TopLoader from "../../../components/ui/TopLoader.jsx";
import useLoad from "../../../hooks/useLoad.js";
import RegistrationDrawer from "./RegistrationDrawer.jsx";
import RegistrationTable from "./RegistrationTable.jsx";
import { REGISTRATION_TABS } from "./registrationTabs.js";

// The first list is the page's main data. If another tab fails, the page stays open.
export default function RegistrationList({ status, isFirst }) {
  const load = useCallback(() => getRegistrations(status), [status]);
  const { data: registrations, error, loading, slow, reload } = useLoad(load, {
    isPage: isFirst,
  });
  const { refreshCounts } = useAdminCounts();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("request");
  const selected = registrations?.find(({ user_id: id }) => id === selectedId);
  const tab = REGISTRATION_TABS[status];

  // Reloads every time, in case the request was decided somewhere else.
  function closeDrawer() {
    setSearchParams({}, { replace: true });
    reload();
    refreshCounts();
  }

  return (
    <>
      {error && <LoadError error={error} onRetry={reload} />}
      {(registrations || loading) && (
        <div className="mc-table-wrap" aria-busy={loading}>
          {loading && <TopLoader />}
          {slow && <StillLoading onRetry={reload} />}
          {registrations?.length > 0 && (
            <RegistrationTable
              registrations={registrations}
              tab={tab}
              selected={selected}
              onSelect={({ user_id: id }) =>
                setSearchParams({ request: id }, { replace: true })
              }
            />
          )}
          {registrations?.length === 0 && (
            <EmptyState icon={UserCheck} title={tab.emptyTitle}>
              {tab.emptyText}
            </EmptyState>
          )}
        </div>
      )}
      {selected && <RegistrationDrawer registration={selected} onClose={closeDrawer} />}
    </>
  );
}
