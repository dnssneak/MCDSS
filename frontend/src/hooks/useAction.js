// Runs an action when a button is pressed, ignoring repeated presses, and keeps any error.
import { useState } from "react";

export default function useAction(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function run() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (actionError) {
      setError(actionError);
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}
