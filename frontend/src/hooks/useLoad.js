// Loads data for a page. `load` must stay the same between renders (use useCallback).
import { useCallback, useEffect, useRef, useState } from "react";

export default function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latest = useRef(0);

  // Keeps the old data while reloading, and ignores replies to earlier calls.
  const reload = useCallback(async () => {
    latest.current += 1;
    const call = latest.current;
    setState((current) => ({ ...current, error: null, loading: true }));
    try {
      const data = await load();
      if (call === latest.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (call === latest.current) setState((current) => ({ ...current, error, loading: false }));
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
