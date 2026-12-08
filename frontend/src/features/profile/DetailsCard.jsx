// "Your details": the name and phone number, which users change themselves (AC-01, AC-02).
import { useState } from "react";
import { updateMe } from "../../api/users.js";
import useAuth from "../../auth/useAuth.js";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import TextField from "../../components/ui/TextField.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import useForm from "../../hooks/useForm.js";
import { getNameError, getPhoneError } from "../../lib/validators.js";

const getValues = (profile) => ({ full_name: profile.full_name, phone: profile.phone ?? "" });

const validate = (values) => ({
  full_name: getNameError(values.full_name, "Enter your full name."),
  phone: getPhoneError(values.phone),
});

export default function DetailsCard({ profile }) {
  const { updateUser } = useAuth();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const { field, submit, busy, dirty, setValues, setErrors } = useForm(getValues(profile), validate);
  useUnsavedChanges(dirty && !busy);

  async function send(values) {
    setFailure(null);
    try {
      const saved = await updateMe(values);
      setValues(getValues(saved));
      updateUser(saved); // also changes the name in the top bar
      showToast("Profile updated", "Your details were saved.");
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      else setFailure(error);
    }
  }

  return (
    <form className="mc-card" onSubmit={submit(send)} noValidate>
      <div className="mc-card__head">
        <h3>Your details</h3>
      </div>
      <div className="mc-card__body stack-4">
        {failure && <Alert title="Something went wrong">{failure.message}</Alert>}
        <TextField
          {...field("full_name")}
          label="Full name"
          autoComplete="name"
          maxLength={100}
        />
        <TextField
          {...field("phone")}
          label="Phone"
          type="tel"
          autoComplete="tel"
          maxLength={13}
        />
      </div>
      <div className="mc-card__foot">
        <SubmitButton busy={busy} busyLabel="Saving">
          Save changes
        </SubmitButton>
      </div>
    </form>
  );
}
