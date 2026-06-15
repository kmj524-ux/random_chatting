"""사용자 REST API."""

from datetime import datetime, timezone

from fastapi import APIRouter, Header, HTTPException

from app.database import db
from app.schemas.models import OnlineStatsResponse, UserResponse, UserUpdateRequest
from app.services.nickname import generate_avatar_seed, generate_nickname
from app.websocket.manager import manager

router = APIRouter(prefix="/api/users", tags=["users"])


async def _get_user_by_session(session_id: str):
    """세션 ID로 사용자 조회, 없으면 생성."""
    user = await db.user.find_unique(where={"sessionId": session_id})
    if user:
        return user

    return await db.user.create(
        data={
            "sessionId": session_id,
            "nickname": generate_nickname(),
            "bio": "",
            "avatarSeed": generate_avatar_seed(),
        }
    )


@router.get("/me", response_model=UserResponse)
async def get_me(x_session_id: str = Header(..., alias="X-Session-Id")):
    """현재 사용자 정보 조회."""
    user = await _get_user_by_session(x_session_id)
    return UserResponse(
        id=user.id,
        nickname=user.nickname,
        bio=user.bio,
        avatarSeed=user.avatarSeed,
        lastSeenAt=user.lastSeenAt,
    )


@router.patch("/me", response_model=UserResponse)
async def update_me(
    body: UserUpdateRequest,
    x_session_id: str = Header(..., alias="X-Session-Id"),
):
    """내 정보 수정 (닉네임, 한줄소개)."""
    user = await _get_user_by_session(x_session_id)

    update_data = {}
    if body.nickname is not None:
        if len(body.nickname.strip()) < 2:
            raise HTTPException(status_code=400, detail="닉네임은 2자 이상이어야 합니다.")
        update_data["nickname"] = body.nickname.strip()
    if body.bio is not None:
        update_data["bio"] = body.bio.strip()

    if update_data:
        user = await db.user.update(where={"id": user.id}, data=update_data)

    return UserResponse(
        id=user.id,
        nickname=user.nickname,
        bio=user.bio,
        avatarSeed=user.avatarSeed,
        lastSeenAt=user.lastSeenAt,
    )


@router.post("/logout")
async def logout(x_session_id: str = Header(..., alias="X-Session-Id")):
    """로그아웃 — 새 세션으로 재시작 (닉네임 재생성)."""
    user = await db.user.find_unique(where={"sessionId": session_id})
    if user:
        # 기존 사용자 삭제 후 새 사용자 생성 (익명 서비스)
        await db.user.delete(where={"id": user.id})

    return {"message": "로그아웃되었습니다. 새로고침하면 새 닉네임이 부여됩니다."}


@router.get("/online", response_model=OnlineStatsResponse)
async def get_online_count():
    """온라인 사용자 수."""
    return OnlineStatsResponse(onlineCount=manager.online_count)
