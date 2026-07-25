"""
Centralized app configuration, loaded from environment variables / .env file.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Groq LLM
    groq_api_key: str = "changeme"
    groq_model: str = "gemma2-9b-it"
    groq_model_fallback: str = "llama-3.3-70b-versatile"

    # Database
    database_url: str = "postgresql+psycopg2://aivoa_user:aivoa_pass@localhost:5432/aivoa_db"

    # App
    app_env: str = "development"
    cors_origins: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
