// Shows Access denied (GL-05) on the Head Radiologist's pages. The API checks the role too.
import { Outlet } from "react-router";
import { isHead } from "../auth/roles.js";
import useAuth from "../auth/useAuth.js";
import AccessDeniedPage from "../features/errors/AccessDeniedPage.jsx";

export default function RequireHead() {
  const { user } = useAuth();
  return isHead(user) ? <Outlet /> : <AccessDeniedPage />;
}
