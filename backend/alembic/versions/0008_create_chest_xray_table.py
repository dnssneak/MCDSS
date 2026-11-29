"""Create the chest_xray table: ChestXRay (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0008"
down_revision = "0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "chest_xray",
        sa.Column(
            "patient_id",
            sa.Uuid(),
            sa.ForeignKey("patient.patient_id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("xray_id", sa.Uuid(), primary_key=True),
        sa.Column("image_path", sa.String(), nullable=False),
        sa.Column("image_format", sa.String(), nullable=False),
        sa.Column(
            "uploaded_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("processing_status", sa.String(), nullable=False),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE chest_xray ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("chest_xray")
