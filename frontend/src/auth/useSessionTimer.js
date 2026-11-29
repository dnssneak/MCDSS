// Warns after 28 idle minutes and ends the session after 30 (DECISIONS.md, D8).
import { useCallback, useEffect, useRef, useState } from "react";
import { refreshSession } from "../api/client.js";
import { END } from "./AuthContext.jsx";
import {
  IDLE_LIMIT_MS,
  KEY,
  WARNING_AT_MS,
  getIdleTime,
  recordActivity,
} from "./lastActivity.js";
import useAuth from "./useAuth.js";

const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"];
const CHECK_EVERY_MS = 1000;
// The refresh token lasts one minute longer than the idle limit to allow for this gap.
const REFRESH_EVERY_MS = 60 * 1000;

export default function useSessionTimer() {
  const { signOut, endSession } = useAuth();
  const [warning, setWarning] = useState(false);
  const lastRefresh = useRef(Date.now());

  const refresh = useCallback(() => {
    lastRefresh.current = Date.now();
    refreshSession().catch((error) => {
      if (error.status === 401) endSession(END.REFUSED, error);
    });
  }, [endSession]);

  const stay = useCallback(() => {
    recordActivity();
    setWarning(false);
    refresh();
  }, [refresh]);

  useEffect(() => {
    let recordedAt = 0;

    function onActivity() {
      // Once the warning is due, only its buttons count as activity.
      const idle = getIdleTime();
      if (idle === null || idle >= WARNING_AT_MS) return;
      const now = Date.now();
      if (now - recordedAt >= CHECK_EVERY_MS) {
        recordedAt = now;
        recordActivity();
      }
      if (now - lastRefresh.current >= REFRESH_EVERY_MS) refresh();
    }

    function check() {
      const idle = getIdleTime();
      if (idle === null) endSession(END.SIGNED_OUT);
      else if (idle >= IDLE_LIMIT_MS) signOut(END.IDLE);
      else setWarning(idle >= WARNING_AT_MS);
    }

    // Reaches background tabs too, before another user can sign in.
    function onStorage(event) {
      if (event.key === KEY && event.newValue === null) endSession(END.SIGNED_OUT);
    }

    const timer = setInterval(check, CHECK_EVERY_MS);
    window.addEventListener("storage", onStorage);
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity));
    };
  }, [refresh, signOut, endSession]);

  return { warning, stay };
}
