// Route table.
import { Navigate, Route, Routes } from "react-router";
import AppShell from "../components/layout/AppShell.jsx";
import ActivityLogPage from "../features/admin/activity-log/ActivityLogPage.jsx";
import ChangeRequestsPage from "../features/admin/change-requests/ChangeRequestsPage.jsx";
import UploadPage from "../features/chest-xrays/UploadPage.jsx";
import XrayViewerPage from "../features/chest-xrays/XrayViewerPage.jsx";
import RecordFormPage from "../features/clinical-records/RecordFormPage.jsx";
import RadiologistDetailPage from "../features/admin/radiologists/RadiologistDetailPage.jsx";
import RadiologistsPage from "../features/admin/radiologists/RadiologistsPage.jsx";
import RegistrationsPage from "../features/admin/registrations/RegistrationsPage.jsx";
import ForgotPasswordPage from "../features/auth/ForgotPasswordPage.jsx";
import RegisterPage from "../features/auth/RegisterPage.jsx";
import ResetPasswordPage from "../features/auth/ResetPasswordPage.jsx";
import SignInPage from "../features/auth/SignInPage.jsx";
import DashboardPage from "../features/dashboard/DashboardPage.jsx";
import NotFoundPage from "../features/errors/NotFoundPage.jsx";
import AddPatientPage from "../features/patients/AddPatientPage.jsx";
import EditPatientPage from "../features/patients/EditPatientPage.jsx";
import PatientDetailPage from "../features/patients/PatientDetailPage.jsx";
import PatientsPage from "../features/patients/PatientsPage.jsx";
import RequestUpdatePage from "../features/patients/RequestUpdatePage.jsx";
import ProfilePage from "../features/profile/ProfilePage.jsx";
import RequireAuth from "./RequireAuth.jsx";
import RequireHead from "./RequireHead.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/patients/new" element={<AddPatientPage />} />
          <Route path="/patients/:displayId" element={<PatientDetailPage />} />
          <Route path="/patients/:displayId/request-update" element={<RequestUpdatePage />} />
          <Route path="/patients/:displayId/clinical-records/new" element={<RecordFormPage />} />
          <Route
            path="/patients/:displayId/clinical-records/:recordId/edit"
            element={<RecordFormPage />}
          />
          <Route path="/patients/:displayId/chest-xrays/new" element={<UploadPage />} />
          <Route path="/patients/:displayId/chest-xrays/:xrayId" element={<XrayViewerPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="/patients/:displayId/edit" element={<RequireHead />}>
          <Route element={<AppShell />}>
            <Route index element={<EditPatientPage />} />
          </Route>
        </Route>
        <Route path="/admin" element={<RequireHead />}>
          <Route element={<AppShell />}>
            <Route path="registrations" element={<RegistrationsPage />} />
            <Route path="radiologists" element={<RadiologistsPage />} />
            <Route path="radiologists/:userId" element={<RadiologistDetailPage />} />
            <Route path="change-requests" element={<ChangeRequestsPage />} />
            <Route path="activity-log" element={<ActivityLogPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
