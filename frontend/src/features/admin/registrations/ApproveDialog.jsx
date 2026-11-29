// AD-06 Approve registration, and AD-08 when it is done.
import { approveRegistration } from "../../../api/registrations.js";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import DecisionDialog from "./DecisionDialog.jsx";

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
    <DecisionDialog
      registration={registration}
      title="Approve this registration?"
      verb="approve"
      confirm={{ label: "Approve registration", busyLabel: "Approving", tone: "primary" }}
      busy={busy}
      error={error}
      onCancel={onCancel}
      onConfirm={run}
    >
      <p>
        They can sign in straight away with the default radiologist permissions. An email with your
        decision is sent to them.
      </p>
    </DecisionDialog>
  );
}
