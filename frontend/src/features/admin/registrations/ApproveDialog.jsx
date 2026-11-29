// AD-06 Approve registration, and AD-08 when it is done.
import { approveRegistration } from "../../../api/registrations.js";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import ApplicantBox from "./ApplicantBox.jsx";
import { getFailure } from "./registrationTabs.js";

export default function ApproveDialog({ registration, onCancel, onDone }) {
  const showToast = useToast();
  const { busy, error, run } = useAction(async () => {
    await approveRegistration(registration.user_id);
    showToast(
      `${registration.full_name} approved`,
      "They have been emailed and can sign in now.",
    );
    onDone();
  });

  return (
    <ConfirmDialog
      title="Approve this registration?"
      confirm={{ label: "Approve registration", busyLabel: "Approving", tone: "primary" }}
      busy={busy}
      error={error}
      failure={getFailure(registration, "approve")}
      onCancel={onCancel}
      onConfirm={run}
    >
      <ApplicantBox registration={registration} />
      <p>
        They can sign in straight away with the default radiologist permissions. An email with your
        decision is sent to them.
      </p>
    </ConfirmDialog>
  );
}
