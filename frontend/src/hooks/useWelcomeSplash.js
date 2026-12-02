// The sign-in and register pages open with the GL-01 splash for a few seconds on every visit
// (DECISIONS.md, 2 Dec 2026).
import { useEffect, useState } from "react";

export const WELCOME_SPLASH_MS = 6000;

export default function useWelcomeSplash() {
  const [showing, setShowing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowing(false), WELCOME_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  return showing;
}
