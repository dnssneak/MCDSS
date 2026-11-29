"""Add the radiologist permissions: the AD-14 list, and access to the dashboard."""

import uuid

from alembic import op
import sqlalchemy as sa

revision = "0013"
down_revision = "0012"
branch_labels = None
depends_on = None

ROLE = "RADIOLOGIST"
PERMISSIONS = (
    ("DASHBOARD", "ACCESS_DASHBOARD"),
    ("PATIENT", "VIEW_PATIENTS"),
    ("PATIENT", "ADD_PATIENTS"),
    ("PATIENT", "REQUEST_PATIENT_UPDATES"),
    ("PATIENT", "REQUEST_PATIENT_DELETIONS"),
    ("CLINICAL_RECORD", "VIEW_CLINICAL_RECORDS"),
    ("CLINICAL_RECORD", "ADD_CLINICAL_RECORDS"),
    ("CHEST_XRAY", "VIEW_CHEST_XRAYS"),
    ("CHEST_XRAY", "UPLOAD_CHEST_XRAYS"),
    ("CHEST_XRAY", "REQUEST_CHEST_XRAY_DELETIONS"),
    ("ASSISTANT", "USE_ASSISTANT"),
)

access_control = sa.table(
    "access_control",
    sa.column("permission_id", sa.Uuid()),
    sa.column("role", sa.String()),
    sa.column("resource", sa.String()),
    sa.column("action", sa.String()),
)
permissions = sa.table("permissions", sa.column("permission_id", sa.Uuid()))


def upgrade() -> None:
    op.bulk_insert(
        access_control,
        [
            {"permission_id": uuid.uuid4(), "role": ROLE, "resource": resource, "action": action}
            for resource, action in PERMISSIONS
        ],
    )


def downgrade() -> None:
    added = sa.select(access_control.c.permission_id).where(access_control.c.role == ROLE)
    op.execute(permissions.delete().where(permissions.c.permission_id.in_(added)))
    op.execute(access_control.delete().where(access_control.c.role == ROLE))
