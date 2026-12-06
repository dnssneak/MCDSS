// "Add patient" button (RD-01, RD-02). Hidden without permission to add patients.
import { Plus } from "lucide-react";
import { Link } from "react-router";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { SMALL_ICON } from "../../components/ui/iconProps.js";

export default function AddPatientLink() {
  const { user } = useAuth();
  if (!can(user, "ADD_PATIENTS")) return null;
  return (
    <Link className="mc-btn mc-btn--primary" to="/patients/new">
      <Plus {...SMALL_ICON} />
      Add patient
    </Link>
  );
}
