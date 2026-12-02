"""Turn off radiologists' change and deletion request permissions (DECISIONS.md, 2 Dec 2026).

They now start off, and the Head Radiologist turns them on for each radiologist. Only the
permissions links change; no tables or columns do.
"""

from alembic import op

revision = "0015"
down_revision = "0014"
branch_labels = None
depends_on = None

ACTIONS = (
    "('REQUEST_PATIENT_UPDATES', 'REQUEST_PATIENT_DELETIONS', 'REQUEST_CHEST_XRAY_DELETIONS')"
)


def _set_allowed(value: bool) -> None:
    op.execute(
        f"""
        UPDATE permissions SET is_allowed = {str(value).upper()}
        WHERE permission_id IN (
            SELECT permission_id FROM access_control
            WHERE role = 'RADIOLOGIST' AND action IN {ACTIONS}
        )
        """
    )


def upgrade() -> None:
    _set_allowed(False)


def downgrade() -> None:
    _set_allowed(True)
