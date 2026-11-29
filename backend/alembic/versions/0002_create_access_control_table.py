"""Create the access_control table: AccessControl (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "access_control",
        sa.Column("permission_id", sa.Uuid(), primary_key=True),
        sa.Column("role", sa.String(), nullable=False),
        sa.Column("resource", sa.String(), nullable=False),
        sa.Column("action", sa.String(), nullable=False),
        sa.UniqueConstraint("role", "resource", "action"),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE access_control ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("access_control")
