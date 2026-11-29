"""Create the clinician_dashboard table: ClinicianDashboard (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "clinician_dashboard",
        sa.Column("dashboard_id", sa.Uuid(), primary_key=True),
        sa.Column("last_accessed", sa.DateTime(timezone=True)),
        sa.Column(
            "user_id", sa.Uuid(), sa.ForeignKey("app_user.user_id"), nullable=False, unique=True
        ),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE clinician_dashboard ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("clinician_dashboard")
