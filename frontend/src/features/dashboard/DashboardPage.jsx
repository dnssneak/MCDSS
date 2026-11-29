// RD-01 for radiologists and AD-01 for the Head Radiologist (UC-01 step 5).
import { useEffect } from "react";
import { recordDashboardVisit } from "../../api/dashboard.js";
import { isHead } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import { formatLongDate } from "../../lib/formatDate.js";

export default function DashboardPage() {
  const { user } = useAuth();
  const today = formatLongDate(new Date());

  // Updates "Last active". The page still works if this fails.
  useEffect(() => {
    recordDashboardVisit().catch(() => {});
  }, []);

  return (
    <PageLayout title="Dashboard">
      <div className="mc-pagehead">
        <div>
          <h1>Dashboard</h1>
          <p>{isHead(user) ? `Radiology department · ${today}` : today}</p>
        </div>
      </div>
    </PageLayout>
  );
}
