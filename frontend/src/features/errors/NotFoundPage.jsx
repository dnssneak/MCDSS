// GL-11 Page not found.
import { Link } from "react-router";
import FullPageMessage from "./FullPageMessage.jsx";

export default function NotFoundPage() {
  return (
    <FullPageMessage
      iconPath="M11 3a8 8 0 1 0 0 16a8 8 0 1 0 0-16M21 21l-4.3-4.3"
      code="Error 404"
      title="Page not found"
      text="The link may be old or typed wrongly. Patients and records keep their IDs, so you can search for them from the dashboard."
    >
      <Link className="mc-btn mc-btn--primary" to="/dashboard">
        Go to dashboard
      </Link>
    </FullPageMessage>
  );
}
