// Confirm the email with the code Supabase sent, in the AU-13 style. Only then is the request
// sent to the Head Radiologist (DECISIONS.md, "Registration safeguards").
import { Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { register, sendRegistrationCode } from "../../api/auth.js";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Alert from "../../components/ui/Alert.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import useForm from "../../hooks/useForm.js";
import CardMessage from "./CardMessage.jsx";

const RESEND_SECONDS = 60; // Supabase allows one code a minute for each email

const validate = ({ code }) => ({
  code: /^\d{6}$/.test(code.trim()) ? undefined : "Enter the 6-digit code from the email.",
});

export default function EmailCodeStep({ details, onSent, onRefused, onBack }) {
  const { field, submit, busy, setErrors } = useForm({ code: "" }, validate);
  const [failure, setFailure] = useState(null);
  const [resending, setResending] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait === 0) return undefined;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function confirm({ code }) {
    setFailure(null);
    try {
      await register({ ...details, code: code.trim() });
      onSent();
    } catch (error) {
      if (error.code === "WRONG_CODE") setErrors(error.fields);
      else if (error.code === "EMAIL_EXISTS" || error.code === "LICENSE_EXISTS") onRefused(error);
      else setFailure(error);
    }
  }

  async function sendAgain() {
    if (resending || wait > 0) return;
    setResending(true);
    setFailure(null);
    try {
      await sendRegistrationCode(details);
      setWait(RESEND_SECONDS);
    } catch (error) {
      setFailure(error);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout>
      <form className="mc-auth__card" onSubmit={submit(confirm)} noValidate>
        <CardMessage tone="info" icon={Mail} title="Check your email">
          We sent a 6-digit code to <b>{details.email}</b>. Enter it to send your request to the
          Head Radiologist. The code works for 10 minutes.
        </CardMessage>
        {failure && <Alert title="Something went wrong">{failure.message}</Alert>}
        <TextField
          {...field("code")}
          label="Code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
        />
        <SubmitButton busy={busy} busyLabel="Checking code" large>
          Confirm email
        </SubmitButton>
        <p className="small muted">
          No email after a few minutes? Check your spam folder, then send the code again.
        </p>
        <button
          className="mc-btn mc-btn--secondary mc-btn--lg mc-btn--block"
          type="button"
          disabled={wait > 0 || busy}
          aria-busy={resending || undefined}
          onClick={sendAgain}
        >
          {resending && <span className="mc-spinner" aria-hidden="true" />}
          {resending && "Sending code"}
          {!resending && (wait > 0 ? `Send the code again in ${wait}s` : "Send the code again")}
        </button>
        <p className="mc-auth__foot">
          <Link className="mc-link" to="/register" onClick={onBack}>
            Change your details
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
