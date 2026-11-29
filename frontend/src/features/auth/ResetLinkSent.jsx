// AU-13 Check your email. The message is the same whether or not the email is registered.
import { Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { requestPasswordReset } from "../../api/auth.js";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Alert from "../../components/ui/Alert.jsx";
import CardMessage from "./CardMessage.jsx";

export default function ResetLinkSent({ email }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null);

  async function sendAgain() {
    if (busy) return;
    setBusy(true);
    setFailure(null);
    try {
      await requestPasswordReset(email);
    } catch (error) {
      setFailure(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mc-auth__card">
        <CardMessage tone="info" icon={Mail} title="Check your email">
          If <b>{email}</b> is registered, a reset link is on its way. The link works for 30
          minutes.
        </CardMessage>
        {failure && <Alert title="Something went wrong">{failure.message}</Alert>}
        <p className="small muted">
          No email after a few minutes? Check your spam folder, then send the link again.
        </p>
        <button
          className="mc-btn mc-btn--secondary mc-btn--lg mc-btn--block"
          type="button"
          aria-busy={busy || undefined}
          onClick={sendAgain}
        >
          {busy && <span className="mc-spinner" aria-hidden="true" />}
          {busy ? "Sending link" : "Send the link again"}
        </button>
        <p className="mc-auth__foot">
          <Link className="mc-link" to="/sign-in">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
