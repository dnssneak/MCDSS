// Form values, field errors and the "busy" state while a form is being sent. `dirty` says the
// values differ from the saved ones, for GL-08 Unsaved changes.
import { useState } from "react";

const differ = (values, saved) =>
  Object.keys(values).some((name) => String(values[name] ?? "") !== String(saved[name] ?? ""));

export default function useForm(initialValues) {
  const [values, setCurrent] = useState(initialValues);
  const [saved, setSaved] = useState(initialValues);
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
      setCurrent((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  // Sets the values after a save or a reset; changes are counted from these.
  const setValues = (next) => {
    setCurrent(next);
    setSaved(next);
  };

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

  const dirty = differ(values, saved);
  return { values, errors, busy, dirty, field, submit, setValues, setErrors };
}
