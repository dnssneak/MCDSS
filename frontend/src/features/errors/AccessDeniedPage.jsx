// GL-05 Access denied. On a patient page it shows inside the page, with its own text (UC-05).
import { Link } from "react-router";
import FullPageMessage, { PageMessage } from "./FullPageMessage.jsx";

const SHIELD = "M12 22s8-4 8-10V5l-8-3l-8 3v7c0 6 8 10 8 10z";

export default function AccessDeniedPage() {
  return (
    <FullPageMessage
      iconPath={SHIELD}
      code="Error 403"
      title="You do not have access to this page"
      text="This page is for the Head Radiologist. If you need it, ask the Head Radiologist to change your permissions."
    >
      <Link className="mc-btn mc-btn--primary" to="/dashboard">
        Go to dashboard
      </Link>
    </FullPageMessage>
  );
}

const NOT_THEIR_PATIENT =
  "This patient was added by another radiologist. Only they and the Head Radiologist can open it.";

export function PatientAccessDenied({ text = NOT_THEIR_PATIENT }) {
  return (
    <div className="center-page__body">
      <PageMessage
        iconPath={SHIELD}
        code="Error 403"
        title="You do not have access to this page"
        text={text}
      >
        <Link className="mc-btn mc-btn--primary" to="/patients">
          Back to patients
        </Link>
      </PageMessage>
    </div>
  );
}
