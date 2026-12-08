// AU-08 to AU-10 Register for access (UC-02, SFR-001), then the email code step.
import { Lock } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { sendRegistrationCode } from "../../api/auth.js";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import PasswordStrength from "../../components/ui/PasswordStrength.jsx";
import SplashScreen from "../../components/ui/SplashScreen.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import useForm from "../../hooks/useForm.js";
import useWelcomeSplash from "../../hooks/useWelcomeSplash.js";
import { meetsEveryRule } from "../../lib/passwordRules.js";
import { getEmailError, getLicenseError, getMatchError, getNameError } from "../../lib/validators.js";
import EmailCodeStep from "./EmailCodeStep.jsx";
import RegistrationSent from "./RegistrationSent.jsx";

// Field names match the API, so its errors can be shown under the right field.
const EMPTY = { full_name: "", email: "", license_number: "", password: "", confirmation: "" };

const validate = (values) => ({
  full_name: getNameError(values.full_name, "Enter your full name."),
  email: getEmailError(values.email),
  license_number: values.license_number.trim()
    ? getLicenseError(values.license_number)
    : "Enter your licence number.",
  // The rules card already shows what is missing, so there is no message (AU-09).
  password: !meetsEveryRule(values.password),
  confirmation: getMatchError(values.password, values.confirmation),
});

export default function RegisterPage() {
  const [sent, setSent] = useState(null);
  const [failure, setFailure] = useState(null);
  const [codeFor, setCodeFor] = useState(null);
  const { values, errors, field, submit, busy, dirty, setErrors } = useForm(EMPTY, validate);
  // Also while the email code step is open: the details typed are still unsent.
  useUnsavedChanges(dirty && !busy && !sent);
  const welcome = useWelcomeSplash();

  // Errors from either step show on this form. One registration per email (DECISIONS.md).
  function showRefusal(error) {
    setCodeFor(null);
    if (error.code === "EMAIL_EXISTS") setFailure(error);
    else if (error.fields) setErrors(error.fields);
    else setFailure(error);
  }

  async function send({ confirmation: _, ...details }) {
    setFailure(null);
    try {
      await sendRegistrationCode(details);
      setCodeFor(details);
    } catch (error) {
      showRefusal(error);
    }
  }

  if (welcome) return <SplashScreen />;
  if (sent) return <RegistrationSent {...sent} />;
  if (codeFor) {
    return (
      <EmailCodeStep
        details={codeFor}
        onSent={() =>
          setSent({ name: codeFor.full_name.trim(), email: codeFor.email.trim(), at: new Date() })
        }
        onRefused={showRefusal}
        onBack={() => setCodeFor(null)}
      />
    );
  }

  const emailTaken = failure?.code === "EMAIL_EXISTS";
  const emailField = field("email");
  const errorCount = Object.values(errors).filter(Boolean).length;
  return (
    <AuthLayout>
      <form className="mc-auth__card" onSubmit={submit(send)} noValidate>
        <div>
          <h1>Register for access</h1>
          <p className="lede">
            For radiologists. The Head Radiologist reviews every request before you can sign in.
          </p>
        </div>
        {errorCount > 0 && (
          <Alert title={`Fix ${errorCount} field${errorCount > 1 ? "s" : ""} to send your request`} />
        )}
        {failure && !emailTaken && <Alert title="Something went wrong">{failure.message}</Alert>}
        <TextField {...field("full_name")} label="Full name" autoComplete="name" maxLength={100} />
        <TextField
          {...emailField}
          label="Work email"
          type="email"
          autoComplete="email"
          maxLength={254}
          error={emailField.error ?? (emailTaken ? failure.message : undefined)}
          errorAction={
            emailTaken && (
              <div className="mc-row field-links">
                <Link className="mc-link" to="/sign-in">
                  Sign in instead
                </Link>
                <Link className="mc-link" to="/forgot-password">
                  Reset password
                </Link>
              </div>
            )
          }
          onChange={(event) => {
            if (emailTaken) setFailure(null);
            emailField.onChange(event);
          }}
        />
        <TextField
          {...field("license_number")}
          label="Licence number"
          placeholder="LN-XXX"
          autoCapitalize="characters"
          maxLength={20}
        />
        <TextField
          {...field("password")}
          label="Password"
          icon={Lock}
          revealable
          type="password"
          autoComplete="new-password"
        >
          <PasswordStrength password={values.password} />
        </TextField>
        <TextField
          {...field("confirmation")}
          label="Confirm password"
          type="password"
          autoComplete="new-password"
        />
        <SubmitButton busy={busy} busyLabel="Sending request" large>
          Send registration request
        </SubmitButton>
        <div className="mc-auth__divider" />
        <p className="mc-auth__foot">
          Already approved?{" "}
          <Link className="mc-link" to="/sign-in">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
