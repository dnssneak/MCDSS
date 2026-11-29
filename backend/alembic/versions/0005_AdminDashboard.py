"""Create the admin_dashboard table: AdminDashboard (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "admin_dashboard",
        sa.Column("dashboard_id", sa.Uuid(), primary_key=True),
        sa.Column("pending_registrations", sa.Integer(), nullable=False),
        sa.Column(
            "user_id", sa.Uuid(), sa.ForeignKey("app_user.user_id"), nullable=False, unique=True
        ),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE admin_dashboard ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("admin_dashboard")
