"""Base class for every model."""

from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

# Fixed names let later migrations change or drop a constraint by name.
NAMING_CONVENTION = {
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "fk": "fk_%(table_name)s_%(column_0_N_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)
