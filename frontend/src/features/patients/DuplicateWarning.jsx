// PT-06 Possible duplicate patient. "Save anyway" submits the form again, allowing the duplicate.
import { TriangleAlert } from "lucide-react";
import { Link } from "react-router";
import Alert from "../../components/ui/Alert.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import { formatDate } from "../../lib/formatDate.js";
import { patientLink } from "./patientLink.js";

export default function DuplicateWarning({ duplicate, busy }) {
  const { patient_name: name, age, gender, display_id: displayId } = duplicate;
  return (
    <>
      <div className="mc-card__body">
        <Alert tone="warning" icon={TriangleAlert} title="A patient with these details already exists">
          {`${name}, ${age}, ${gender} · ${displayId}, added ${formatDate(new Date(duplicate.created_at))}. Open that record, or save anyway if this is a different person.`}
        </Alert>
      </div>
      <div className="mc-card__foot">
        <Link className="mc-btn mc-btn--secondary" {...patientLink(duplicate)}>
          Open existing patient
        </Link>
        <SubmitButton busy={busy} busyLabel="Saving">
          Save anyway
        </SubmitButton>
      </div>
    </>
  );
}
