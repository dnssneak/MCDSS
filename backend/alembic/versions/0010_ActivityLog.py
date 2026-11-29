"""Create the activity_log table: ActivityLog (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0010"
down_revision = "0009"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "activity_log",
        sa.Column("log_id", sa.Uuid(), primary_key=True),
        sa.Column("activity_type", sa.String(), nullable=False),
        sa.Column(
            "activity_timestamp",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column(
            "patient_id",
            sa.Uuid(),
            sa.ForeignKey("patient.patient_id", ondelete="SET NULL"),
        ),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("activity_log")
