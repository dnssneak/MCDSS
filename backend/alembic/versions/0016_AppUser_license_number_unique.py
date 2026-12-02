"""Make AppUser.licenseNumber unique, like the email (DECISIONS.md, 2 Dec 2026).

A unique constraint, so two registrations at the same moment cannot save the same number. It
fails if two accounts already share a number: fix those first.
"""

from alembic import op

revision = "0016"
down_revision = "0015"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_unique_constraint("uq_app_user_license_number", "app_user", ["license_number"])


def downgrade() -> None:
    op.drop_constraint("uq_app_user_license_number", "app_user", type_="unique")
