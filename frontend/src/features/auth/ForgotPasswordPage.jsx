// AU-12 and AU-13 Forgot password (SFR-003).
import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { requestPasswordReset } from "../../api/auth.js";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Alert from "../../components/ui/Alert.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import useForm from "../../hooks/useForm.js";
import { getEmailError } from "../../lib/validators.js";
import ResetLinkSent from "./ResetLinkSent.jsx";

const validate = ({ email }) => ({ email: getEmailError(email) });

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState(null);
  const [failure, setFailure] = useState(null);
  const { field, submit, busy } = useForm({ email: "" }, validate);

  async function send({ email }) {
    setFailure(null);
    try {
      await requestPasswordReset(email);
      setSentTo(email.trim());
    } catch (error) {
      setFailure(error);
    }
  }

  if (sentTo) return <ResetLinkSent email={sentTo} />;

  return (
    <AuthLayout>
      <form className="mc-auth__card" onSubmit={submit(send)} noValidate>
        <Link className="back" to="/sign-in">
          <ArrowLeft {...SMALL_ICON} />
          Back to sign in
        </Link>
        <div>
          <h1>Reset your password</h1>
          <p className="lede">
            Enter the email you registered with. We will send a link to set a new password.
          </p>
        </div>
        {failure && <Alert title="Something went wrong">{failure.message}</Alert>}
        <TextField {...field("email")} label="Email" icon={Mail} type="email" autoComplete="email" />
        <SubmitButton busy={busy} busyLabel="Sending link" large>
          Send reset link
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
