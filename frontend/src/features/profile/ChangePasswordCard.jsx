// AC-03 to AC-05 Change password (SFR-003).
import { Lock } from "lucide-react";
import { useState } from "react";
import { changePassword } from "../../api/users.js";
import useAuth from "../../auth/useAuth.js";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import PasswordStrength from "../../components/ui/PasswordStrength.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import useForm from "../../hooks/useForm.js";
import { getPasswordError } from "../../lib/passwordRules.js";
import { getMatchError } from "../../lib/validators.js";

const EMPTY = { current_password: "", new_password: "", confirmation: "" };

// Must match change_password() in backend/app/services/password_service.py.
const SAME_PASSWORD = "Choose a new password that is different from your current one.";

const validate = (values) => ({
  current_password: values.current_password ? undefined : "Enter your current password.",
  new_password:
    getPasswordError(values.new_password) ??
    (values.new_password === values.current_password ? SAME_PASSWORD : undefined),
  confirmation: getMatchError(
    values.new_password,
    values.confirmation,
    "The two new passwords do not match.",
  ),
});

export default function ChangePasswordCard() {
  const { startSession } = useAuth();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const { values, field, submit, busy, dirty, setValues, setErrors } = useForm(EMPTY, validate);
  useUnsavedChanges(dirty && !busy);

  async function send({ current_password: current, new_password: next }) {
    setFailure(null);
    try {
      startSession(await changePassword(current, next)); // this device stays signed in
      setValues(EMPTY);
      showToast("Password changed", "Use the new password next time you sign in.");
    } catch (error) {
      if (error.code === "WRONG_PASSWORD") setErrors({ current_password: error.message });
      else if (error.fields) setErrors(error.fields);
      else setFailure(error);
    }
  }

  return (
    <form className="mc-card" onSubmit={submit(send)} noValidate>
      <div className="mc-card__head">
        <h3>Change password</h3>
      </div>
      <div className="mc-card__body stack-4">
        {failure && <Alert title="Something went wrong">{failure.message}</Alert>}
        <TextField
          {...field("current_password")}
          label="Current password"
          icon={Lock}
          type="password"
          autoComplete="current-password"
        />
        <div className="mc-form-grid">
          <TextField
            {...field("new_password")}
            label="New password"
            icon={Lock}
            type="password"
            autoComplete="new-password"
          >
            <PasswordStrength password={values.new_password} />
          </TextField>
          <TextField
            {...field("confirmation")}
            label="Confirm new password"
            icon={Lock}
            type="password"
            autoComplete="new-password"
          />
        </div>
        <p className="cap">You stay signed in on this device.</p>
      </div>
      <div className="mc-card__foot">
        <SubmitButton busy={busy} busyLabel="Saving">
          Update password
        </SubmitButton>
      </div>
    </form>
  );
}
