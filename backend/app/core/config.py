"""Application settings, read from the .env file in the repository root."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    database_url: SecretStr = Field(min_length=1)
    jwt_secret: SecretStr = Field(min_length=32)
    frontend_origin: str = "http://localhost:5173"
    gmail_address: str = ""
    gmail_app_password: SecretStr = SecretStr("")
    groq_api_key: SecretStr = SecretStr("")
    # Supabase Auth checks the registration email codes, and Supabase Storage keeps the chest
    # X-ray files (DECISIONS.md).
    supabase_url: str = ""
    supabase_secret_key: SecretStr = SecretStr("")  # server only: it can manage every account

    @property
    def sqlalchemy_url(self) -> str:
        """Supabase gives a plain postgresql:// URL, but SQLAlchemy must be told to use psycopg 3."""
        _, _, rest = self.database_url.get_secret_value().partition("://")
        return f"postgresql+psycopg://{rest}"

    @property
    def uses_https(self) -> bool:
        return self.frontend_origin.startswith("https://")


class HeadSettings(BaseSettings):
    """Details of the first Head Radiologist (DECISIONS.md, D4). Only the seed script needs them."""

    model_config = SettingsConfigDict(env_file=ENV_FILE, env_prefix="HEAD_", extra="ignore")

    full_name: str = Field(min_length=1)
    email: str = Field(min_length=3)
    license_number: str = Field(min_length=1)
    password: SecretStr = Field(min_length=10)


@lru_cache
def get_settings() -> Settings:
    return Settings()
