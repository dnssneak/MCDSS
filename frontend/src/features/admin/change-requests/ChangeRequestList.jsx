// One tab of change requests (AD-17, AD-18), and the panel that opens from it. The open request
// is in the URL, so the dashboard and the patient page can link straight to it.
import { ClipboardCheck } from "lucide-react";
import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { getChangeRequests } from "../../../api/changeRequests.js";
import { useAdminCounts } from "../../../auth/AdminCounts.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import LoadError from "../../../components/ui/LoadError.jsx";
import StillLoading from "../../../components/ui/StillLoading.jsx";
import TopLoader from "../../../components/ui/TopLoader.jsx";
import useLoad from "../../../hooks/useLoad.js";
import ChangeRequestDrawer from "./ChangeRequestDrawer.jsx";
import ChangeRequestTable from "./ChangeRequestTable.jsx";
import { REQUEST_TABS } from "./requestTabs.js";

// The first list is the page's main data. If another tab fails, the page stays open.
export default function ChangeRequestList({ status, isFirst }) {
  const load = useCallback(() => getChangeRequests(status), [status]);
  const { data: requests, error, loading, slow, reload } = useLoad(load, { isPage: isFirst });
  const { refreshCounts } = useAdminCounts();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("request");
  const selected = requests?.find(({ request_id: id }) => id === selectedId);
  const tab = REQUEST_TABS[status];

  // Reloads every time, in case the request was decided somewhere else.
  function closeDrawer() {
    setSearchParams({}, { replace: true });
    reload();
    refreshCounts();
  }

  return (
    <>
      {error && <LoadError error={error} onRetry={reload} />}
      {(requests || loading) && (
        <div className="mc-table-wrap" aria-busy={loading}>
          {loading && <TopLoader />}
          {slow && <StillLoading onRetry={reload} />}
          {requests?.length > 0 && (
            <ChangeRequestTable
              requests={requests}
              tab={tab}
              selected={selected}
              onSelect={({ request_id: id }) => setSearchParams({ request: id }, { replace: true })}
            />
          )}
          {requests?.length === 0 && (
            <EmptyState icon={ClipboardCheck} title={tab.emptyTitle}>
              {tab.emptyText}
            </EmptyState>
          )}
        </div>
      )}
      {selected && <ChangeRequestDrawer request={selected} onClose={closeDrawer} />}
    </>
  );
}
