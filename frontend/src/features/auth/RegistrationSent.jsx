// AU-11 Registration sent (UC-02).
import { Clock } from "lucide-react";
import { Link } from "react-router";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import { formatDateTime } from "../../lib/formatDate.js";
import CardMessage from "./CardMessage.jsx";

export default function RegistrationSent({ name, email, at }) {
  return (
    <AuthLayout>
      <div className="mc-auth__card">
        <CardMessage tone="warn" icon={Clock} title="Request sent for approval">
          The Head Radiologist will review your registration. You can sign in once it is approved,
          and we will email you at <b>{email}</b> with the decision.
        </CardMessage>
        <dl className="mc-dl">
          <dt>Name</dt>
          <dd>{name}</dd>
          <dt>Sent</dt>
          <dd>{formatDateTime(at)}</dd>
          <dt>Status</dt>
          <dd>
            <span className="mc-badge mc-badge--warning">
              <span className="dot" />
              Awaiting approval
            </span>
          </dd>
        </dl>
        <Link className="mc-btn mc-btn--secondary mc-btn--lg mc-btn--block" to="/sign-in">
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
