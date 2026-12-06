// AD-17 Change requests (UC-05). Radiologists cannot change or delete records without the Head
// Radiologist's approval (DECISIONS.md).
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useAdminCounts } from "../../../auth/AdminCounts.jsx";
import PageLayout from "../../../components/layout/PageLayout.jsx";
import Tabs from "../../../components/ui/Tabs.jsx";
import ChangeRequestList from "./ChangeRequestList.jsx";
import { REQUEST_TABS } from "./requestTabs.js";

export default function ChangeRequestsPage() {
  const [status, setStatus] = useState("PENDING");
  const [isFirst, setIsFirst] = useState(true);
  const [, setSearchParams] = useSearchParams();
  const { pendingRequests } = useAdminCounts();

  // Also clears the open request, so it does not open again on another tab.
  function selectTab(next) {
    setStatus(next);
    setIsFirst(false);
    setSearchParams({}, { replace: true });
  }

  const tabs = Object.entries(REQUEST_TABS).map(([id, { label }]) => ({
    id,
    label: id === "PENDING" ? `${label} (${pendingRequests})` : label,
  }));

  return (
    <PageLayout section="Administration" title="Change requests">
      <div className="mc-pagehead">
        <div>
          <h1>Change requests</h1>
          <p>Radiologists cannot change or delete records without your approval.</p>
        </div>
      </div>
      <Tabs tabs={tabs} selected={status} onSelect={selectTab} />
      {/* The key clears the previous tab's rows. */}
      <ChangeRequestList key={status} status={status} isFirst={isFirst} />
    </PageLayout>
  );
}
