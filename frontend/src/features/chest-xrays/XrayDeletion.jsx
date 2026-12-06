// The XR-12 Request deletion button and its XR-16 dialog. Disabled while any request for this
// patient waits (PT-13), or, with a line saying so, when the permission is off (DECISIONS.md).
import { Trash2 } from "lucide-react";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import XrayDeletionDialog from "./XrayDeletionDialog.jsx";

export default function XrayDeletion({ patient, xray, asking, onAsk, onSent }) {
  const { user } = useAuth();
  const allowed = can(user, "REQUEST_CHEST_XRAY_DELETIONS");
  return (
    <div className="stack-2">
      <button
        className="mc-btn mc-btn--secondary mc-btn--danger-text self-start"
        type="button"
        disabled={!allowed || Boolean(patient.pending_request)}
        onClick={() => onAsk(true)}
      >
        <Trash2 {...SMALL_ICON} />
        Request deletion
      </button>
      {!allowed && <p className="muted">Request deletion is not enabled for your account.</p>}
      {asking && (
        <XrayDeletionDialog
          patient={patient}
          xray={xray}
          onCancel={() => onAsk(false)}
          onSent={() => {
            onAsk(false);
            onSent();
          }}
        />
      )}
    </div>
  );
}
