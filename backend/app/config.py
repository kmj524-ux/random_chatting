"""애플리케이션 설정 모듈."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """환경 변수 기반 설정."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # PostgreSQL 연결 문자열
    database_url: str = "postgresql://hanultari:hanultari@localhost:5432/hanultari"

    # CORS 허용 오리진 (쉼표 구분)
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # WebSocket 및 REST API 기본 URL (프론트엔드 참고용)
    app_host: str = "0.0.0.0"
    app_port: int = 8000

    @property
    def cors_origin_list(self) -> list[str]:
        """CORS 오리진 목록 반환."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
