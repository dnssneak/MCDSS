// One tab of registration requests (AD-03, AD-04), and the panel that opens from it.
import { UserCheck } from "lucide-react";
import { useCallback, useState } from "react";
import { getRegistrations } from "../../../api/registrations.js";
import { useAdminCounts } from "../../../auth/AdminCounts.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import useLoad from "../../../hooks/useLoad.js";
import RegistrationDrawer from "./RegistrationDrawer.jsx";
import RegistrationTable from "./RegistrationTable.jsx";
import { REGISTRATION_TABS } from "./registrationTabs.js";

export default function RegistrationList({ status }) {
  const load = useCallback(() => getRegistrations(status), [status]);
  const { data: registrations, error, loading, reload } = useLoad(load);
  const { refreshCounts } = useAdminCounts();
  const [selected, setSelected] = useState(null);
  const tab = REGISTRATION_TABS[status];

  // Reloads every time, in case the request was decided somewhere else.
  function closeDrawer() {
    setSelected(null);
    reload();
    refreshCounts();
  }

  return (
    <>
      {error && (
        <>
          <Alert title="Something went wrong">{error.message}</Alert>
          <div>
            <button className="mc-btn mc-btn--secondary mc-btn--sm" type="button" onClick={reload}>
              Try again
            </button>
          </div>
        </>
      )}
      {(registrations || loading) && (
        <div className="mc-table-wrap" aria-busy={loading}>
          {loading && (
            <div className="toploader">
              <span />
            </div>
          )}
          {registrations?.length > 0 && (
            <RegistrationTable
              registrations={registrations}
              tab={tab}
              selected={selected}
              onSelect={setSelected}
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
