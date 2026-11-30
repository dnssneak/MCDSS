// RD-01 for radiologists and AD-01 for the Head Radiologist (UC-01 step 5, SFR-020).
import { useEffect } from "react";
import { getDashboard, recordDashboardVisit } from "../../api/dashboard.js";
import { isHead } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import useLoad from "../../hooks/useLoad.js";
import { formatLongDate } from "../../lib/formatDate.js";
import AddPatientLink from "./AddPatientLink.jsx";
import FirstUse from "./FirstUse.jsx";
import HeadDashboard from "./HeadDashboard.jsx";
import RadiologistDashboard from "./RadiologistDashboard.jsx";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading, slow, reload } = useLoad(getDashboard, { isPage: true });
  const today = formatLongDate(new Date());
  const clinician = data?.clinician;
  // RD-02. Without permission to view patients, "patients" is empty and RD-01 is shown.
  const firstUse = clinician?.patients?.total === 0;

  // Updates "Last active". The page still works if this fails.
  useEffect(() => {
    recordDashboardVisit().catch(() => {});
  }, []);

  return (
    <PageLayout title="Dashboard">
      {loading && <TopLoader />}
      <div className="mc-pagehead">
        <div>
          <h1>Dashboard</h1>
          <p>{isHead(user) ? `Radiology department · ${today}` : today}</p>
        </div>
        {clinician && !firstUse && <AddPatientLink />}
      </div>
      {error && <LoadError error={error} onRetry={reload} />}
      {slow && <StillLoading onRetry={reload} />}
      {data?.admin && <HeadDashboard dashboard={data.admin} />}
      {clinician && firstUse && <FirstUse dashboard={clinician} />}
      {clinician && !firstUse && <RadiologistDashboard dashboard={clinician} />}
    </PageLayout>
  );
}
