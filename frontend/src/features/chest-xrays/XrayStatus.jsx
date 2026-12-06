// The X-ray's processingStatus as a badge. Only "Validated" exists until AI analysis is built.
import Badge from "../../components/ui/Badge.jsx";

const STATUSES = { VALIDATED: { tone: "success", label: "Validated" } };

export default function XrayStatus({ status }) {
  return <Badge {...STATUSES[status]} />;
}
