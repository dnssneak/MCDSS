// PT-02 No patients yet, and PT-03 when the search or gender filter matches none.
import { Search, Users } from "lucide-react";
import { Link } from "react-router";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import EmptyState from "../../components/ui/EmptyState.jsx";

export default function NoPatients({ filtered, search, onClear }) {
  const { user } = useAuth();
  if (!filtered) {
    const addLink = can(user, "ADD_PATIENTS") && (
      <Link className="mc-btn mc-btn--primary mc-btn--sm" to="/patients/new">
        Add patient
      </Link>
    );
    return (
      <EmptyState icon={Users} title="No patients yet" link={addLink}>
        Patients you add appear here.
      </EmptyState>
    );
  }
  return (
    <EmptyState
      icon={Search}
      title={search ? `No patients match "${search}"` : "No patients match this filter"}
      action={{ label: search ? "Clear search" : "Clear filter", onClick: onClear }}
    >
      Search by full name or patient ID, for example PT-2026-00148.
    </EmptyState>
  );
}
