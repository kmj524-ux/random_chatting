"""Prisma 데이터베이스 연결 관리."""

from prisma import Prisma

# 전역 Prisma 클라이언트 인스턴스
db = Prisma()


async def connect_db() -> None:
    """애플리케이션 시작 시 DB 연결."""
    await db.connect()


async def disconnect_db() -> None:
    """애플리케이션 종료 시 DB 연결 해제."""
    await db.disconnect()
