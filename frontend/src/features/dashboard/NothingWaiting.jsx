// Shown when there are no registrations or change requests to decide (AD-02).
import { CircleCheck } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState.jsx";

export default function NothingWaiting() {
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Waiting for your decision</h3>
      </div>
      <EmptyState icon={CircleCheck} title="Nothing waiting for you">
        New registrations and patient change requests appear here when radiologists send them.
      </EmptyState>
    </div>
  );
}
