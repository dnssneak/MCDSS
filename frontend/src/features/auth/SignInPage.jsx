// AU-01 to AU-07 Sign in, and GL-04 Session expired (UC-01, SFR-002).
import { Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { END } from "../../auth/AuthContext.jsx";
import useAuth from "../../auth/useAuth.js";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Modal from "../../components/ui/Modal.jsx";
import SplashScreen from "../../components/ui/SplashScreen.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import useForm from "../../hooks/useForm.js";
import useWelcomeSplash from "../../hooks/useWelcomeSplash.js";
import { getEmailError } from "../../lib/validators.js";
import SignInAlert from "./SignInAlert.jsx";
import SuspendedAlert from "./SuspendedAlert.jsx";

const validate = ({ email, password }) => ({
  email: getEmailError(email),
  password: password ? undefined : "Enter your password.",
});

export default function SignInPage() {
  const { status, reason, error: endError, signIn, dismissEnd } = useAuth();
  const location = useLocation();
  const [signInError, setSignInError] = useState(null);
  const { field, submit, busy, setValues } = useForm({ email: "", password: "" });
  const welcome = useWelcomeSplash();

  // Signed-in users go straight to their dashboard, without the welcome splash.
  if (status === "loading" || (welcome && status !== "signedIn")) return <SplashScreen />;
  // Back to the page they asked for, or to their dashboard.
  if (status === "signedIn") return <Navigate to={location.state?.from ?? "/dashboard"} replace />;

  async function send({ email, password }) {
    setSignInError(null);
    dismissEnd();
    try {
      await signIn(email, password);
    } catch (error) {
      setSignInError(error);
      setValues({ email, password: "" });
    }
  }

  const error = signInError ?? endError;
  // AU-06 replaces the form, so the user reads it before trying again.
  if (error?.code === "ACCOUNT_SUSPENDED") {
    const back = () => {
      setSignInError(null);
      dismissEnd();
    };
    return (
      <AuthLayout>
        <SuspendedAlert error={error} onBack={back} />
      </AuthLayout>
    );
  }
  return (
    <AuthLayout>
      <form className="mc-auth__card" onSubmit={submit(validate, send)} noValidate>
        <div>
          <h1>Sign in</h1>
          <p className="lede">Use the email and password you registered with.</p>
        </div>
        {error && <SignInAlert error={error} />}
        <TextField
          {...field("email")}
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="name@hospital.pk"
        />
        <TextField
          {...field("password")}
          label="Password"
          labelAction={
            <Link className="mc-link" to="/forgot-password">
              Forgot password?
            </Link>
          }
          icon={Lock}
          revealable
          type="password"
          autoComplete="current-password"
        />
        <SubmitButton busy={busy} busyLabel="Signing in" large>
          Sign in
        </SubmitButton>
        <div className="mc-auth__divider" />
        <p className="mc-auth__foot">
          New radiologist?{" "}
          <Link className="mc-link" to="/register">
            Register for access
          </Link>
        </p>
      </form>
      {reason === END.IDLE && (
        <Modal
          title="Your session has ended"
          onCancel={dismissEnd}
          actions={
            <button className="mc-btn mc-btn--primary" type="button" onClick={dismissEnd}>
              Sign in again
            </button>
          }
        >
          <p>You were signed out after 30 minutes without activity. Sign in again to continue.</p>
        </Modal>
      )}
    </AuthLayout>
  );
}
