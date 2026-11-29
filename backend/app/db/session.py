"""Connection to the Supabase database."""

from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session

from app.core.config import get_settings


@lru_cache
def get_engine() -> Engine:
    return create_engine(
        get_settings().sqlalchemy_url,
        # Supabase closes idle connections, so check each one before using it.
        pool_pre_ping=True,
        # Patient data crosses the internet, so never fall back to an unencrypted connection.
        connect_args={"sslmode": "require", "connect_timeout": 10},
    )


def get_session() -> Iterator[Session]:
    with Session(get_engine()) as session:
        yield session
