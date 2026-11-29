"""Runs the Alembic migrations against the database in .env (DATABASE_URL)."""

from alembic import context

from app.core.config import get_settings
from app.db.base import Base
from app.db.session import get_engine
from app import models  # noqa: F401  (registers every table on Base.metadata)


def run_offline() -> None:
    context.configure(
        url=get_settings().sqlalchemy_url,
        target_metadata=Base.metadata,
        literal_binds=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_online() -> None:
    with get_engine().connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_offline()
else:
    run_online()
