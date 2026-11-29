"""Create the diagnosis_history table: DiagnosisHistory (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0009"
down_revision = "0008"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "diagnosis_history",
        sa.Column(
            "patient_id",
            sa.Uuid(),
            sa.ForeignKey("patient.patient_id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("history_id", sa.Uuid(), primary_key=True),
        sa.Column("examination_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("diagnosis_summary", sa.Text(), nullable=False),
        sa.Column("dashboard_id", sa.Uuid(), sa.ForeignKey("admin_dashboard.dashboard_id")),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE diagnosis_history ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("diagnosis_history")
