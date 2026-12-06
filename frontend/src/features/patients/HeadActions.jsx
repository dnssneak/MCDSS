// The Head Radiologist edits and deletes patients directly (PT-17, PT-18; DECISIONS.md,
// 6 Dec 2026). Radiologists send requests instead.
import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { patientLink } from "./patientLink.js";

export default function HeadActions({ patient, onDelete }) {
  return (
    <div className="mc-row">
      <Link className="mc-btn mc-btn--secondary" {...patientLink(patient, "/edit")}>
        <Pencil {...SMALL_ICON} />
        Edit patient
      </Link>
      <button className="mc-btn mc-btn--secondary mc-btn--danger-text" type="button" onClick={onDelete}>
        <Trash2 {...SMALL_ICON} />
        Delete patient
      </button>
    </div>
  );
}
