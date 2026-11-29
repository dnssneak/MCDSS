// Reloads the user each time they open a page, so permission changes apply straight away.
// If the account has been suspended, this request also ends the session.
import { useEffect } from "react";
import { useLocation } from "react-router";
import { getMe } from "../api/users.js";
import useAuth from "./useAuth.js";

export default function useUserRefresh() {
  const { updateUser } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    // If this fails, the page's own requests show the error. The API always checks permissions.
    getMe().then(updateUser, () => {});
  }, [pathname, updateUser]);
}
