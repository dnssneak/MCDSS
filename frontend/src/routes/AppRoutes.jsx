// Route table.
import { Navigate, Route, Routes } from "react-router";
import SignInPage from "../features/auth/SignInPage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/sign-in" replace />} />
      <Route path="/sign-in" element={<SignInPage />} />
    </Routes>
  );
}
