// Why sign-in failed or the session ended (AU-03 to AU-06). The API sends the explanation.
import { Clock } from "lucide-react";
import Alert from "../../components/ui/Alert.jsx";
import SuspendedAlert from "./SuspendedAlert.jsx";

const ALERTS = {
  INVALID_CREDENTIALS: { title: "Email or password is incorrect" },
  ACCOUNT_PENDING: {
    tone: "warning",
    icon: Clock,
    title: "Your registration is awaiting approval",
  },
  ACCOUNT_REJECTED: { title: "Your registration was not approved" },
  SESSION_ENDED: { title: "Your session has ended" },
};

export default function SignInAlert({ error }) {
  if (error.code === "ACCOUNT_SUSPENDED") return <SuspendedAlert error={error} />;
  return (
    <Alert {...(ALERTS[error.code] ?? { title: "Something went wrong" })}>{error.message}</Alert>
  );
}
