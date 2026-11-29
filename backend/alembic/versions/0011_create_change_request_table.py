"""Create the change_request table: ChangeRequest (ERD, figure 5.4)."""

from alembic import op
import sqlalchemy as sa

revision = "0011"
down_revision = "0010"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "change_request",
        sa.Column("request_id", sa.Uuid(), primary_key=True),
        sa.Column("request_type", sa.String(), nullable=False),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column("reason", sa.Text()),
        sa.Column("status", sa.String(), nullable=False),
        sa.Column(
            "requested_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("review_note", sa.Text()),
        sa.Column("requested_by", sa.Uuid(), sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column(
            "patient_id",
            sa.Uuid(),
            sa.ForeignKey("patient.patient_id", ondelete="SET NULL"),
        ),
    )
    # With RLS on and no policies, Supabase's public API cannot read or change this table.
    op.execute("ALTER TABLE change_request ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("change_request")
