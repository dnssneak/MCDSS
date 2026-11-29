// Gives a component the signed-in user and the session actions.
import { useContext } from "react";
import { AuthContext } from "./AuthContext.jsx";

export default function useAuth() {
  return useContext(AuthContext);
}
