// AU-14 and AU-15 Set a new password (SFR-003).
import { Lock } from "lucide-react";
import { useState } from "react";
import { resetPassword } from "../../api/auth.js";
import { END } from "../../auth/AuthContext.jsx";
import useAuth from "../../auth/useAuth.js";
import Alert from "../../components/ui/Alert.jsx";
import PasswordStrength from "../../components/ui/PasswordStrength.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import useForm from "../../hooks/useForm.js";
import { getPasswordError } from "../../lib/passwordRules.js";
import { getMatchError } from "../../lib/validators.js";

const validate = (values) => ({
  new_password: getPasswordError(values.new_password),
  confirmation: getMatchError(values.new_password, values.confirmation),
});

export default function NewPasswordForm({ token, email, onDone, onExpired }) {
  const { endSession } = useAuth();
  const [failure, setFailure] = useState(null);
  const { values, field, submit, busy, setErrors } = useForm(
    {
      new_password: "",
      confirmation: "",
    },
    validate,
  );

  async function send({ new_password: newPassword }) {
    setFailure(null);
    try {
      await resetPassword(token, newPassword);
      endSession(END.SIGNED_OUT); // the API has also cleared this browser's session cookie
      onDone();
    } catch (error) {
      if (error.code === "RESET_LINK_INVALID") onExpired();
      else if (error.fields) setErrors(error.fields);
      else setFailure(error);
    }
  }

  return (
    <form className="mc-auth__card" onSubmit={submit(send)} noValidate>
      <div>
        <h1>Set a new password</h1>
        <p className="lede">{`For ${email}. You will be signed out on other devices.`}</p>
      </div>
      {failure && <Alert title="Something went wrong">{failure.message}</Alert>}
      <TextField
        {...field("new_password")}
        label="New password"
        icon={Lock}
        revealable
        type="password"
        autoComplete="new-password"
      >
        <PasswordStrength password={values.new_password} />
      </TextField>
      <TextField
        {...field("confirmation")}
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
      />
      <SubmitButton busy={busy} busyLabel="Saving" large>
        Save new password
      </SubmitButton>
    </form>
  );
}
