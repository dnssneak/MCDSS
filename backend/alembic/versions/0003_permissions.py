"""Create the permissions table: links AppUser and AccessControl (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "permissions",
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("app_user.user_id"), primary_key=True),
        sa.Column(
            "permission_id",
            sa.Uuid(),
            sa.ForeignKey("access_control.permission_id"),
            primary_key=True,
        ),
        sa.Column("is_allowed", sa.Boolean(), nullable=False),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE permissions ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("permissions")
