// AD-14 Edit permissions, and AD-15 when they are saved. Each permission is separate.
import { useState } from "react";
import { savePermissions } from "../../../api/radiologists.js";
import Alert from "../../../components/ui/Alert.jsx";
import Drawer from "../../../components/ui/Drawer.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";

function getAllowed(groups) {
  const permissions = groups.flatMap((group) => group.permissions);
  return permissions.filter((permission) => permission.is_allowed).map(({ action }) => action);
}

export default function PermissionsDrawer({ radiologist, onClose }) {
  const { full_name: name, permission_groups: groups } = radiologist;
  const showToast = useToast();
  const [allowed, setAllowed] = useState(() => new Set(getAllowed(groups)));
  const { busy, error, run } = useAction(async () => {
    await savePermissions(radiologist.user_id, [...allowed]);
    showToast(`Permissions saved for ${name}`);
    onClose();
  });

  function toggle(action) {
    setAllowed((current) => {
      const next = new Set(current);
      if (!next.delete(action)) next.add(action);
      return next;
    });
  }

  return (
    <Drawer
      label={name}
      title="Edit permissions"
      onClose={busy ? undefined : onClose}
      actions={
        <>
          <button
            className="mc-btn mc-btn--secondary"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="mc-btn mc-btn--primary"
            type="button"
            aria-busy={busy || undefined}
            onClick={run}
          >
            {busy && <span className="mc-spinner" aria-hidden="true" />}
            {busy ? "Saving" : "Save permissions"}
          </button>
        </>
      }
    >
      {error && <Alert title={`Could not save permissions for ${name}`}>{error.message}</Alert>}
      <p className="small muted">
        Changes apply the next time this radiologist opens a page.
      </p>
      {groups.map((group) => (
        <fieldset
          key={group.name}
          className="mc-fieldset mc-fieldset--checks"
          disabled={busy}
        >
          <legend>{group.name}</legend>
          {group.permissions.map(({ action, name: permissionName }) => (
            <label key={action} className="mc-check">
              <input
                type="checkbox"
                checked={allowed.has(action)}
                onChange={() => toggle(action)}
              />
              {permissionName}
            </label>
          ))}
        </fieldset>
      ))}
    </Drawer>
  );
}
