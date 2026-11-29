// Short success messages in the top right corner (GL-10).
import { CircleCheck, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MEDIUM_ICON, SMALL_ICON } from "./iconProps.js";

const HIDE_AFTER_MS = 5000;
const ToastContext = createContext(null);

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = useCallback((title, text) => setToast({ title, text }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), HIDE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={showToast}>
      {children}
      <div className="toast-stack" role="status">
        {toast && (
          <div className="toast">
            <CircleCheck {...MEDIUM_ICON} className="mc-icon md t-ok" />
            <div className="grow">
              <b>{toast.title}</b>
              {toast.text && <span className="muted">{toast.text}</span>}
            </div>
            <button className="x" type="button" aria-label="Dismiss" onClick={() => setToast(null)}>
              <X {...SMALL_ICON} />
            </button>
          </div>
        )}
      </div>
    </ToastContext>
  );
}
