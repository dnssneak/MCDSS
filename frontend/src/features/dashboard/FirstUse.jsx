// RD-02 Dashboard when the radiologist has no patients.
import { CircleCheck, Users } from "lucide-react";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import Alert from "../../components/ui/Alert.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { MEDIUM_ICON } from "../../components/ui/iconProps.js";
import { formatDate } from "../../lib/formatDate.js";
import AddPatientLink from "./AddPatientLink.jsx";

export default function FirstUse({ dashboard }) {
  const { user } = useAuth();
  const { approved_at: approvedAt, approved_by: approvedBy } = dashboard;
  return (
    <>
      {approvedAt && (
        <Alert
          tone="success"
          icon={CircleCheck}
          iconProps={MEDIUM_ICON}
          title="Your account is approved"
        >
          {`Approved ${approvedBy ? `by ${approvedBy} ` : ""}on ${formatDate(new Date(approvedAt))}.`}
        </Alert>
      )}
      <div className="mc-card">
        <EmptyState icon={Users} title="No patients yet" link={<AddPatientLink />}>
          {can(user, "ADD_PATIENTS")
            ? "Add a patient to start recording clinical data and uploading chest X-rays."
            : "You do not have permission to add patients."}
        </EmptyState>
      </div>
    </>
  );
}
