"""한울타리 — FastAPI 메인 애플리케이션."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import connect_db, disconnect_db
from app.routers import blocks, reports, rooms, users
from app.websocket.handler import websocket_endpoint


@asynccontextmanager
async def lifespan(app: FastAPI):
    """앱 시작/종료 시 DB 연결 관리."""
    await connect_db()
    yield
    await disconnect_db()


app = FastAPI(
    title="한울타리 Random Chat API",
    description="2026 AnA 소프트웨어 나눔 축제 — 개발자 랜덤 채팅 서비스",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS 설정 (React 프론트엔드)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# REST API 라우터 등록
app.include_router(users.router)
app.include_router(rooms.router)
app.include_router(reports.router)
app.include_router(blocks.router)


@app.get("/api/health")
async def health_check():
    """헬스체크."""
    return {"status": "ok", "service": "hanultari-chat"}


@app.websocket("/ws/{session_id}")
async def websocket_route(websocket: WebSocket, session_id: str):
    """WebSocket 실시간 통신 엔드포인트."""
    await websocket_endpoint(websocket, session_id)
