"""Permission names, in the groups and order shown on AD-14."""

from enum import StrEnum


class Action(StrEnum):
    ACCESS_DASHBOARD = "ACCESS_DASHBOARD"
    VIEW_PATIENTS = "VIEW_PATIENTS"
    ADD_PATIENTS = "ADD_PATIENTS"
    REQUEST_PATIENT_UPDATES = "REQUEST_PATIENT_UPDATES"
    REQUEST_PATIENT_DELETIONS = "REQUEST_PATIENT_DELETIONS"
    VIEW_CLINICAL_RECORDS = "VIEW_CLINICAL_RECORDS"
    ADD_CLINICAL_RECORDS = "ADD_CLINICAL_RECORDS"
    VIEW_CHEST_XRAYS = "VIEW_CHEST_XRAYS"
    UPLOAD_CHEST_XRAYS = "UPLOAD_CHEST_XRAYS"
    REQUEST_CHEST_XRAY_DELETIONS = "REQUEST_CHEST_XRAY_DELETIONS"
    USE_ASSISTANT = "USE_ASSISTANT"


# The Head Radiologist can change these. ACCESS_DASHBOARD is left out, because it controls
# signing in, and suspending the account already does that.
PERMISSION_GROUPS: dict[str, dict[Action, str]] = {
    "Patients": {
        Action.VIEW_PATIENTS: "View patients they added",
        Action.ADD_PATIENTS: "Add patients",
        Action.REQUEST_PATIENT_UPDATES: "Request patient updates",
        Action.REQUEST_PATIENT_DELETIONS: "Request patient deletions",
    },
    "Clinical records": {
        Action.VIEW_CLINICAL_RECORDS: "View clinical records",
        Action.ADD_CLINICAL_RECORDS: "Add clinical records",
    },
    "Chest X-rays": {
        Action.VIEW_CHEST_XRAYS: "View chest X-rays",
        Action.UPLOAD_CHEST_XRAYS: "Upload chest X-rays",
        Action.REQUEST_CHEST_XRAY_DELETIONS: "Request chest X-ray deletions",
    },
    "Assistant": {
        Action.USE_ASSISTANT: "Use the Assistant",
    },
}

# Off for a newly approved radiologist until the Head Radiologist turns them on (DECISIONS.md,
# 2 Dec 2026). The Head Radiologist's own permissions are always on.
OFF_BY_DEFAULT = frozenset(
    {
        Action.REQUEST_PATIENT_UPDATES,
        Action.REQUEST_PATIENT_DELETIONS,
        Action.REQUEST_CHEST_XRAY_DELETIONS,
    }
)

PERMISSION_NAMES = {
    action: name for group in PERMISSION_GROUPS.values() for action, name in group.items()
}
