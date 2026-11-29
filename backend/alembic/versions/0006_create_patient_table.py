"""Create the patient table: Patient (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "patient",
        sa.Column("patient_id", sa.Uuid(), primary_key=True),
        sa.Column("patient_name", sa.String(), nullable=False),
        sa.Column("age", sa.Integer(), nullable=False),
        sa.Column("gender", sa.String(), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("created_by", sa.Uuid(), sa.ForeignKey("app_user.user_id"), nullable=False),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE patient ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("patient")
