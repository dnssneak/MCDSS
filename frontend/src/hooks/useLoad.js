// Loads data for a page or list. `load` must stay the same between renders (use useCallback).
// `isPage`: if the server fails on the first load, the whole page is replaced (ErrorBoundary).
// `slow`: the first load is taking longer than the SRDS allows (NFR 4.1.1).
import { useCallback, useEffect, useRef, useState } from "react";

const SLOW_AFTER_MS = 10_000;

export default function useLoad(load, { isPage = false } = {}) {
  const [state, setState] = useState({
    data: null,
    error: null,
    loading: true,
    loaded: false, // has loaded at least once, even if there was nothing to show
    call: 0,
  });
  const [slow, setSlow] = useState(false);
  const latest = useRef(0);

  // Keeps the old data while reloading, and ignores replies to earlier calls.
  const reload = useCallback(async () => {
    latest.current += 1;
    const call = latest.current;
    setState((current) => ({ ...current, error: null, loading: true, call }));
    try {
      const data = await load();
      if (call === latest.current) {
        setState({ data, error: null, loading: false, loaded: true, call });
      }
    } catch (error) {
      if (call === latest.current) setState((current) => ({ ...current, error, loading: false }));
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Starts again with each call.
  const { data, error, loading, loaded, call } = state;
  useEffect(() => {
    if (!loading || loaded) return undefined;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading, loaded, call]);

  if (isPage && !loaded && error?.status >= 500) throw error;
  return { data, error, loading, slow, reload };
}
