// Providers and the router. A data router (createBrowserRouter) is needed so a page with unsaved
// changes can hold a navigation and ask first (GL-08, DECISIONS.md F16); the route table itself
// stays in AppRoutes.
import { RouterProvider, createBrowserRouter } from "react-router";
import { AuthProvider } from "./auth/AuthContext.jsx";
import { UnsavedChangesProvider } from "./components/layout/UnsavedChanges.jsx";
import { ToastProvider } from "./components/ui/Toast.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

function Root() {
  return (
    <AuthProvider>
      <ToastProvider>
        <UnsavedChangesProvider>
          <AppRoutes />
        </UnsavedChangesProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

const router = createBrowserRouter([{ path: "*", element: <Root /> }]);

export default function App() {
  return <RouterProvider router={router} />;
}
