// AD-19 Change request details. A pending update is approved here, and a deletion after AD-20.
// Rejecting opens AD-21 with the note. Decided requests open read-only, and a request whose
// patient was already deleted can only be rejected (DECISIONS.md, 6 Dec 2026).
import { useId, useState } from "react";
import { approveChangeRequest } from "../../../api/changeRequests.js";
import Alert from "../../../components/ui/Alert.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Drawer from "../../../components/ui/Drawer.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import { formatDateTime } from "../../../lib/formatDate.js";
import ApproveDeletionDialog from "./ApproveDeletionDialog.jsx";
import ChangesTable from "./ChangesTable.jsx";
import RejectRequestDialog, { PENDING_FAILURE } from "./RejectRequestDialog.jsx";
import { REQUEST_TYPES, getRecords, getXRays } from "./requestTabs.js";

const DECIDED = {
  APPROVED: { tone: "success", label: "Approved" },
  REJECTED: { tone: "neutral", label: "Rejected" },
};

const showDate = (value) => formatDateTime(new Date(value));

export default function ChangeRequestDrawer({ request, onClose }) {
  const noteId = useId();
  const showToast = useToast();
  const [note, setNote] = useState("");
  const [dialog, setDialog] = useState(null);
  const { status, decision, changes } = request;
  const pending = status === "PENDING";
  const deleted = request.current === null;
  const isUpdate = request.request_type === "UPDATE_PATIENT";
  const approval = useAction(async () => {
    await approveChangeRequest(request.request_id);
    const renamed = changes.find(({ field }) => field === "patient_name");
    showToast(
      `${renamed?.new ?? request.patient_name} updated`,
      `${request.requested_by} can see the change now.`,
    );
    onClose();
  });
  const refused = approval.error?.status >= 400 && approval.error.status < 500;
  const dialogProps = { request, onCancel: () => setDialog(null), onDone: onClose };

  const actions = pending ? (
    <>
      <button className="mc-btn mc-btn--secondary" type="button" onClick={() => setDialog("reject")}>
        Reject
      </button>
      {!deleted && (
        <button
          className="mc-btn mc-btn--primary"
          type="button"
          aria-busy={approval.busy || undefined}
          onClick={isUpdate ? approval.run : () => setDialog("delete")}
        >
          {approval.busy && <span className="mc-spinner" aria-hidden="true" />}
          {approval.busy ? "Approving" : "Approve change"}
        </button>
      )}
    </>
  ) : (
    <button className="mc-btn mc-btn--secondary" type="button" onClick={onClose}>
      Close
    </button>
  );

  return (
    <>
      <Drawer
        label={REQUEST_TYPES[request.request_type].name}
        title={request.patient_name}
        meta={<span className="mono">{request.patient_display_id}</span>}
        onClose={onClose}
        actions={actions}
      >
        {!pending && <Badge {...DECIDED[status]} />}
        {approval.error && (
          <Alert title="Could not approve this request">
            {refused ? approval.error.message : PENDING_FAILURE}
          </Alert>
        )}
        {pending && deleted && (
          <Alert tone="warning" title="This patient was deleted">
            The request can only be rejected.
          </Alert>
        )}
        <dl className="mc-dl">
          <dt>Requested by</dt>
          <dd>{request.requested_by}</dd>
          <dt>Sent</dt>
          <dd>{showDate(request.requested_at)}</dd>
          <dt>Reason</dt>
          <dd>{request.reason}</dd>
          {decision && (
            <>
              <dt>{`${DECIDED[status].label} by`}</dt>
              <dd>{decision.decided_by}</dd>
              <dt>{DECIDED[status].label}</dt>
              <dd>{showDate(decision.decided_at)}</dd>
            </>
          )}
          {request.review_note && (
            <>
              <dt>Note</dt>
              <dd>{request.review_note}</dd>
            </>
          )}
        </dl>
        {isUpdate && <ChangesTable request={request} />}
        {!isUpdate && pending && !deleted && (
          <div className="stack-2">
            <h3 className="drawer__section">What will be removed</h3>
            <p>{`The patient, ${getRecords(request)} and ${getXRays(request)}.`}</p>
          </div>
        )}
        {pending && (
          <div className="mc-field">
            <label className="mc-label" htmlFor={noteId}>
              Note to radiologist <span className="opt">(required if you reject)</span>
            </label>
            <textarea
              className="mc-textarea"
              id={noteId}
              rows={3}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
        )}
      </Drawer>
      {/* Beside the panel, not inside it, so Escape closes only the dialog. */}
      {dialog === "reject" && <RejectRequestDialog {...dialogProps} note={note} />}
      {dialog === "delete" && <ApproveDeletionDialog {...dialogProps} />}
    </>
  );
}
