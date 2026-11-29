// Form values, field errors and the "busy" state while a form is being sent.
import { useState } from "react";

export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  // Props for one field. Typing in a field clears its error.
  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    error: errors[name],
    disabled: busy,
    onChange: (event) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  // Checks the values. If there are no errors, sends the form, ignoring repeated submits.
  const submit = (validate, send) => async (event) => {
    event.preventDefault();
    if (busy) return;
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      await send(values);
    } finally {
      setBusy(false);
    }
  };

  return { values, errors, busy, field, submit, setValues, setErrors };
}
