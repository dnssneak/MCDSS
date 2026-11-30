// Knows whether the browser is online, and shows a message when the connection returns (GL-07).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { publicRequest } from "../../api/client.js";
import { useToast } from "../ui/Toast.jsx";

const ConnectionContext = createContext(null);

export const useConnection = () => useContext(ConnectionContext);

export function ConnectionProvider({ children }) {
  const showToast = useToast();
  const [online, setOnline] = useState(navigator.onLine);
  const wasOffline = useRef(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    if (online && wasOffline.current) showToast("Back online", "You can save changes again.");
    wasOffline.current = !online;
  }, [online, showToast]);

  // The browser can be slow to notice. Any reply, even an error, means the connection works.
  const checkConnection = useCallback(async () => {
    try {
      await publicRequest("/health");
      setOnline(true);
    } catch (error) {
      if (error.status !== 0) setOnline(true);
    }
  }, []);

  const value = useMemo(() => ({ online, checkConnection }), [online, checkConnection]);
  return <ConnectionContext value={value}>{children}</ConnectionContext>;
}
