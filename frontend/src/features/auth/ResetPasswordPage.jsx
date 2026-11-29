// AU-14 to AU-17: opens a reset link, then shows the form, the expired message or success.
import { CircleCheck, Clock } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { checkResetLink } from "../../api/auth.js";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Alert from "../../components/ui/Alert.jsx";
import CardMessage from "./CardMessage.jsx";
import NewPasswordForm from "./NewPasswordForm.jsx";

const CHECKING = { step: "checking" };

export default function ResetPasswordPage() {
  const token = useLocation().hash.slice(1);
  const [state, setState] = useState(CHECKING);

  const showFailure = useCallback((error) => {
    const expired = error.code === "RESET_LINK_INVALID";
    setState(expired ? { step: "expired" } : { step: "failed", error });
  }, []);

  useEffect(() => {
    let current = true; // ignores the reply if another link has been opened since
    setState(CHECKING);
    checkResetLink(token).then(
      ({ email }) => current && setState({ step: "form", email }),
      (error) => current && showFailure(error),
    );
    return () => {
      current = false;
    };
  }, [token, showFailure]);

  return (
    <AuthLayout>
      {state.step === "form" ? (
        <NewPasswordForm
          token={token}
          email={state.email}
          onDone={() => setState({ step: "done" })}
          onExpired={() => setState({ step: "expired" })}
        />
      ) : (
        <div className="mc-auth__card">
          {state.step === "checking" && (
            <span className="mc-spinner" role="status" aria-label="Checking the link" />
          )}
          {state.step === "failed" && (
            <Alert title="Something went wrong">{state.error.message}</Alert>
          )}
          {state.step === "expired" && <LinkExpired />}
          {state.step === "done" && <PasswordChanged />}
        </div>
      )}
    </AuthLayout>
  );
}

function LinkExpired() {
  return (
    <>
      <CardMessage tone="warn" icon={Clock} title="This reset link has expired" compact>
        Reset links work for 30 minutes and only once. Ask for a new one to continue.
      </CardMessage>
      <Link className="mc-btn mc-btn--primary mc-btn--lg mc-btn--block" to="/forgot-password">
        Send a new link
      </Link>
      <p className="mc-auth__foot">
        <Link className="mc-link" to="/sign-in">
          Back to sign in
        </Link>
      </p>
    </>
  );
}

function PasswordChanged() {
  return (
    <>
      <CardMessage tone="ok" icon={CircleCheck} title="Password changed" compact>
        Sign in with your new password. Other devices have been signed out.
      </CardMessage>
      <Link className="mc-btn mc-btn--primary mc-btn--lg mc-btn--block" to="/sign-in">
        Sign in
      </Link>
    </>
  );
}
