// Permissions on AD-11. Shows all 10, not the 5 lines in the design (DECISIONS.md).
import { Check, X } from "lucide-react";
import { SMALL_ICON } from "../../../components/ui/iconProps.js";

export default function PermissionsCard({ radiologist, onEdit }) {
  const permissions = radiologist.permission_groups.flatMap((group) => group.permissions);
  const canEdit = ["APPROVED", "SUSPENDED"].includes(radiologist.account_status);
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Permissions</h3>
        {canEdit && (
          <button
            className="mc-btn mc-btn--ghost mc-btn--sm"
            type="button"
            aria-label="Edit the permissions on this card"
            onClick={onEdit}
          >
            Edit
          </button>
        )}
      </div>
      <div className="mc-card__body">
        <ul className="mc-checks mc-checks--card">
          {permissions.map(({ action, name, is_allowed: isAllowed }) => {
            const Icon = isAllowed ? Check : X;
            return (
              <li key={action} className={isAllowed ? "ok" : "bad"}>
                <Icon {...SMALL_ICON} />
                {name}
                <span className="mc-sr">{isAllowed ? " (allowed)" : " (not allowed)"}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
