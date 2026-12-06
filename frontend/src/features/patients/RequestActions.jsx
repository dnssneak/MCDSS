// Request update (PT-10) and Request deletion (PT-11), for the radiologist who added the patient
// (UC-05). Both are disabled while a request waits (PT-13). A button whose permission is off is
// disabled, and a line under the header says so (DECISIONS.md, 6 Dec 2026).
import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { can } from "../../auth/roles.js";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { patientLink } from "./patientLink.js";

export function getAllowed(user) {
  return {
    update: can(user, "REQUEST_PATIENT_UPDATES"),
    deletion: can(user, "REQUEST_PATIENT_DELETIONS"),
  };
}

export default function RequestActions({ patient, user, onRequestDeletion }) {
  const allowed = getAllowed(user);
  const waiting = Boolean(patient.pending_request);
  const update = (
    <>
      <Pencil {...SMALL_ICON} />
      Request update
    </>
  );
  return (
    <div className="mc-row">
      {allowed.update && !waiting ? (
        <Link className="mc-btn mc-btn--secondary" {...patientLink(patient, "/request-update")}>
          {update}
        </Link>
      ) : (
        <button className="mc-btn mc-btn--secondary" type="button" disabled>
          {update}
        </button>
      )}
      <button
        className="mc-btn mc-btn--secondary mc-btn--danger-text"
        type="button"
        disabled={!allowed.deletion || waiting}
        onClick={onRequestDeletion}
      >
        <Trash2 {...SMALL_ICON} />
        Request deletion
      </button>
    </div>
  );
}

export function NotEnabledNote({ user }) {
  const allowed = getAllowed(user);
  const off = [];
  if (!allowed.update) off.push("Request update");
  if (!allowed.deletion) off.push("Request deletion");
  if (off.length === 0) return null;
  const verb = off.length === 1 ? "is" : "are";
  return <p className="muted">{`${off.join(" and ")} ${verb} not enabled for your account.`}</p>;
}
