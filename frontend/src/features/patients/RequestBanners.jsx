// PT-13 while a change request waits, and PT-14 after a rejection, for the radiologist who sent
// it. PT-14 stays until it is dismissed in this browser or a new request is sent. The Head
// Radiologist sees a note with a link to the request instead (DECISIONS.md, 6 Dec 2026).
import { CircleAlert, Clock, Info } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { formatWhen, getAsked, getKind, getRejectedKind } from "./requestText.js";

const DISMISSED = "mcdss-dismissed-requests";
const KEEP = 50;

function getDismissed() {
  try {
    return JSON.parse(localStorage.getItem(DISMISSED)) ?? [];
  } catch {
    return [];
  }
}

function Banner({ tone, icon: Icon, children, action }) {
  return (
    <div className={`banner banner--${tone} patient-banner`} role="status">
      <Icon {...SMALL_ICON} />
      <span className="grow">{children}</span>
      {action}
    </div>
  );
}

export default function RequestBanners({ patient, head }) {
  const { pending_request: pending, rejected_request: rejected } = patient;
  const [dismissed, setDismissed] = useState(getDismissed);

  function dismiss() {
    const next = [rejected.request_id, ...dismissed].slice(0, KEEP);
    localStorage.setItem(DISMISSED, JSON.stringify(next));
    setDismissed(next);
  }

  if (pending && head) {
    return (
      <Banner
        tone="info"
        icon={Info}
        action={
          <Link
            className="mc-btn mc-btn--ghost mc-btn--sm"
            to={`/admin/change-requests?request=${pending.request_id}`}
          >
            Review request
          </Link>
        }
      >
        <b>{`${getKind(pending)} awaiting approval.`}</b>
        {` ${pending.requested_by} asked to ${getAsked(pending)} on ${formatWhen(pending.requested_at)}.`}
      </Banner>
    );
  }
  if (pending) {
    return (
      <Banner tone="warning" icon={Clock}>
        <b>{`${getKind(pending)} awaiting approval.`}</b>
        {` You asked to ${getAsked(pending)} on ${formatWhen(pending.requested_at)}. Update and deletion are paused until the Head Radiologist decides.`}
      </Banner>
    );
  }
  if (rejected && !dismissed.includes(rejected.request_id)) {
    const { decision } = rejected;
    const by = decision ? ` by ${decision.decided_by} on ${formatWhen(decision.decided_at)}` : "";
    return (
      <Banner
        tone="error"
        icon={CircleAlert}
        action={
          <button className="mc-btn mc-btn--ghost mc-btn--sm" type="button" onClick={dismiss}>
            Dismiss
          </button>
        }
      >
        <b>{`${getRejectedKind(rejected)} rejected`}</b>
        {`${by}. Reason: ${rejected.review_note}`}
      </Banner>
    );
  }
  return null;
}
