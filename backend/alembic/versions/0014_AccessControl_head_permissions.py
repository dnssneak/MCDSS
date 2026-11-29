"""Add the Head Radiologist's permissions, and allow them for every Head Radiologist."""

from alembic import op

revision = "0014"
down_revision = "0013"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # The Head Radiologist gets the same permissions as a radiologist. ACCESS_DASHBOARD is
    # skipped if the setup script has already added it.
    op.execute(
        """
        INSERT INTO access_control (permission_id, role, resource, action)
        SELECT gen_random_uuid(), 'HEAD_RADIOLOGIST', resource, action
        FROM access_control
        WHERE role = 'RADIOLOGIST'
        ON CONFLICT (role, resource, action) DO NOTHING
        """
    )
    op.execute(
        """
        INSERT INTO permissions (user_id, permission_id, is_allowed)
        SELECT app_user.user_id, access_control.permission_id, true
        FROM app_user
        JOIN access_control ON access_control.role = app_user.role
        WHERE app_user.role = 'HEAD_RADIOLOGIST'
        ON CONFLICT (user_id, permission_id) DO NOTHING
        """
    )


def downgrade() -> None:
    # Keeps ACCESS_DASHBOARD, because the Head Radiologist needs it to sign in.
    op.execute(
        """
        DELETE FROM permissions
        USING access_control
        WHERE permissions.permission_id = access_control.permission_id
            AND access_control.role = 'HEAD_RADIOLOGIST'
            AND access_control.action <> 'ACCESS_DASHBOARD'
        """
    )
    op.execute(
        """
        DELETE FROM access_control
        WHERE role = 'HEAD_RADIOLOGIST' AND action <> 'ACCESS_DASHBOARD'
        """
    )
