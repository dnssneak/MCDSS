"""Allow only one Head Radiologist (DECISIONS.md, 2 Dec 2026).

A partial unique index on AppUser.role: at most one row can have the HEAD_RADIOLOGIST role, so a
second Head cannot be added by any route, script or direct insert. No columns change.
"""

from alembic import op
import sqlalchemy as sa

revision = "0017"
down_revision = "0016"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_index(
        "uq_app_user_one_head",
        "app_user",
        ["role"],
        unique=True,
        postgresql_where=sa.text("role = 'HEAD_RADIOLOGIST'"),
    )


def downgrade() -> None:
    op.drop_index("uq_app_user_one_head", table_name="app_user")
