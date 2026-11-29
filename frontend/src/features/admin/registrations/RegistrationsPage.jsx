// AD-03 Registration requests (UC-04, SFR-017).
import { useState } from "react";
import { useAdminCounts } from "../../../auth/AdminCounts.jsx";
import PageLayout from "../../../components/layout/PageLayout.jsx";
import Tabs from "../../../components/ui/Tabs.jsx";
import RegistrationList from "./RegistrationList.jsx";
import { REGISTRATION_TABS } from "./registrationTabs.js";

export default function RegistrationsPage() {
  const [status, setStatus] = useState("PENDING");
  const { pendingRegistrations } = useAdminCounts();

  const tabs = Object.entries(REGISTRATION_TABS).map(([id, { label }]) => ({
    id,
    label: id === "PENDING" ? `${label} (${pendingRegistrations})` : label,
  }));

  return (
    <PageLayout section="Administration" title="Registrations">
      <div className="mc-pagehead">
        <div>
          <h1>Registration requests</h1>
          <p>Radiologists waiting for access. Check each applicant before you approve.</p>
        </div>
      </div>
      <Tabs tabs={tabs} selected={status} onSelect={setStatus} />
      {/* The key clears the previous tab's rows. */}
      <RegistrationList key={status} status={status} />
    </PageLayout>
  );
}
