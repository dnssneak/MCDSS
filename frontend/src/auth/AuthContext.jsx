// Holds the signed-in user, and starts, restores and ends the session (UC-01, SFR-002).
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/auth.js";
import { refreshSession, setAccessToken, setSessionEndedHandler } from "../api/client.js";
import { IDLE_LIMIT_MS, clearActivity, getIdleTime, recordActivity } from "./lastActivity.js";

export const AuthContext = createContext(null);

// Why the session ended. After SIGNED_OUT, the next user does not return to the last page.
export const END = { SIGNED_OUT: "signedOut", IDLE: "idle", REFUSED: "refused" };

const LOADING = { status: "loading", user: null };
const signedOut = (reason, error) => ({ status: "signedOut", user: null, reason, error });

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(LOADING);

  // A refreshed session never has the approval banner, so it cannot come back after a reload.
  const startSession = useCallback((session) => {
    setAccessToken(session.access_token);
    recordActivity();
    setAuth({
      status: "signedIn",
      user: session.user,
      approvalNotice: Boolean(session.show_approval_notice),
    });
  }, []);

  // The dashboard takes the banner once, so it does not show again in this session.
  const takeApprovalNotice = useCallback(
    () => setAuth((current) => ({ ...current, approvalNotice: false })),
    [],
  );

  const endSession = useCallback((reason, error) => {
    setAccessToken(null);
    clearActivity();
    // Keeps the first reason, so a late reply cannot replace it.
    setAuth((current) => (current.status === "signedOut" ? current : signedOut(reason, error)));
  }, []);

  // If this request fails, the cookie still expires by itself within 31 minutes.
  const signOut = useCallback(
    (reason = END.SIGNED_OUT) => {
      authApi.logout().catch(() => {});
      endSession(reason);
    },
    [endSession],
  );

  const signIn = useCallback(
    async (email, password) => startSession(await authApi.login(email, password)),
    [startSession],
  );

  // Ignores a reply for another user, or one that arrives after signing out.
  const updateUser = useCallback((user) => {
    setAuth((current) =>
      current.user?.user_id === user.user_id ? { ...current, user } : current,
    );
  }, []);

  const dismissEnd = useCallback(
    () => setAuth((current) => (current.status === "signedOut" ? signedOut() : current)),
    [],
  );

  useEffect(() => {
    setSessionEndedHandler((error) => endSession(END.REFUSED, error));
  }, [endSession]);

  // Restores the session after the page is reloaded, unless the idle limit has passed.
  useEffect(() => {
    const idle = getIdleTime();
    if (idle === null) {
      // In development, React runs this twice. Keep the reason set by the first run.
      setAuth((current) => (current.status === "loading" ? signedOut() : current));
    } else if (idle >= IDLE_LIMIT_MS) {
      signOut(END.IDLE);
    } else {
      refreshSession().then(startSession, (error) => {
        if (error.status === 401) endSession(END.REFUSED, error);
        else setAuth(signedOut(END.REFUSED, error));
      });
    }
  }, [startSession, signOut, endSession]);

  const value = useMemo(
    () => ({
      ...auth,
      signIn,
      signOut,
      startSession,
      endSession,
      updateUser,
      dismissEnd,
      takeApprovalNotice,
    }),
    [auth, signIn, signOut, startSession, endSession, updateUser, dismissEnd, takeApprovalNotice],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}
