// Loads an X-ray image or preview through the API (it needs the access token, so a plain <img
// src> cannot fetch it) and gives a URL for <img>, freed again when it is no longer shown.
import { useCallback, useEffect, useState } from "react";

export default function useImage(load) {
  const [state, setState] = useState({ url: null, failed: false, call: 0 });
  const retry = useCallback(
    () => setState((current) => ({ ...current, failed: false, call: current.call + 1 })),
    [],
  );

  useEffect(() => {
    let url = null;
    let active = true;
    load()
      .then((blob) => {
        url = URL.createObjectURL(blob);
        if (active) setState((current) => ({ ...current, url, failed: false }));
        else URL.revokeObjectURL(url);
      })
      .catch(() => active && setState((current) => ({ ...current, url: null, failed: true })));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [load, state.call]);

  return { url: state.url, failed: state.failed, loading: !state.url && !state.failed, retry };
}
