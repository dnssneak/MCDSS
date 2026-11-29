// When the user was last active. Every tab shares it, and only the time is saved, never a token.
export const KEY = "mcdss-last-activity";

export const IDLE_LIMIT_MS = 30 * 60 * 1000;
export const WARNING_AT_MS = 28 * 60 * 1000;

export const recordActivity = () => localStorage.setItem(KEY, String(Date.now()));
export const clearActivity = () => localStorage.removeItem(KEY);

// Returns null when no tab has a session.
export function getIdleTime() {
  const saved = localStorage.getItem(KEY);
  return saved === null ? null : Date.now() - Number(saved);
}
