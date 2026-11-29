// Sends signed-out users to sign in, and then back to the page they asked for.
import { Navigate, Outlet, useLocation } from "react-router";
import { AdminCountsProvider } from "../auth/AdminCounts.jsx";
import { END } from "../auth/AuthContext.jsx";
import SessionWarning from "../auth/SessionWarning.jsx";
import useAuth from "../auth/useAuth.js";
import SplashScreen from "../components/ui/SplashScreen.jsx";

export default function RequireAuth() {
  const { status, reason } = useAuth();
  const { pathname, search } = useLocation();

  if (status === "loading") return <SplashScreen />;
  if (status === "signedOut") {
    const from = reason === END.SIGNED_OUT ? undefined : pathname + search;
    return <Navigate to="/sign-in" state={{ from }} replace />;
  }
  return (
    <AdminCountsProvider>
      <Outlet />
      <SessionWarning />
    </AdminCountsProvider>
  );
}
