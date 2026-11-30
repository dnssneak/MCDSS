// Sends signed-out users to sign in, and then back to the page they asked for.
import { Navigate, Outlet, useLocation } from "react-router";
import { AdminCountsProvider } from "../auth/AdminCounts.jsx";
import { END } from "../auth/AuthContext.jsx";
import SessionWarning from "../auth/SessionWarning.jsx";
import useAuth from "../auth/useAuth.js";
import { ConnectionProvider } from "../components/layout/ConnectionProvider.jsx";
import SplashScreen from "../components/ui/SplashScreen.jsx";
import { AssistantProvider } from "../features/assistant/AssistantContext.jsx";
import ErrorBoundary from "../features/errors/ErrorBoundary.jsx";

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
      <AssistantProvider>
        <ConnectionProvider>
          <ErrorBoundary pathname={pathname}>
            <Outlet />
          </ErrorBoundary>
        </ConnectionProvider>
      </AssistantProvider>
      <SessionWarning />
    </AdminCountsProvider>
  );
}
