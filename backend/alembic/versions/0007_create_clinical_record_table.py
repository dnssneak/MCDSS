"""Create the clinical_record table: ClinicalRecord (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "clinical_record",
        sa.Column(
            "patient_id",
            sa.Uuid(),
            sa.ForeignKey("patient.patient_id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("record_id", sa.Uuid(), primary_key=True),
        sa.Column("symptoms", sa.Text()),
        sa.Column("medical_history", sa.Text()),
        sa.Column("smoking_status", sa.Text()),
        sa.Column("vital_signs", sa.Text()),
        sa.Column("lab_results", sa.Text()),
        sa.Column(
            "recorded_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE clinical_record ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("clinical_record")
