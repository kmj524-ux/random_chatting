"""차단 REST API."""

from fastapi import APIRouter, Header, HTTPException

from app.database import db
from app.schemas.models import BlockRequest

router = APIRouter(prefix="/api/blocks", tags=["blocks"])


@router.post("")
async def block_user(
    body: BlockRequest,
    x_session_id: str = Header(..., alias="X-Session-Id"),
):
    """사용자 차단."""
    blocker = await db.user.find_unique(where={"sessionId": x_session_id})
    if not blocker:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

    if blocker.id == body.blockedId:
        raise HTTPException(status_code=400, detail="자기 자신을 차단할 수 없습니다.")

    blocked = await db.user.find_unique(where={"id": body.blockedId})
    if not blocked:
        raise HTTPException(status_code=404, detail="차단 대상을 찾을 수 없습니다.")

    # 이미 차단했는지 확인
    existing = await db.block.find_first(
        where={"blockerId": blocker.id, "blockedId": body.blockedId}
    )
    if existing:
        return {"message": "이미 차단된 사용자입니다."}

    await db.block.create(
        data={
            "blockerId": blocker.id,
            "blockedId": body.blockedId,
        }
    )

    return {"message": "사용자를 차단했습니다. 더 이상 매칭되지 않습니다."}


@router.get("")
async def list_blocks(x_session_id: str = Header(..., alias="X-Session-Id")):
    """내가 차단한 사용자 목록."""
    user = await db.user.find_unique(where={"sessionId": x_session_id})
    if not user:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

    blocks = await db.block.find_many(where={"blockerId": user.id})

    result = []
    for b in blocks:
        blocked = await db.user.find_unique(where={"id": b.blockedId})
        if blocked:
            result.append(
                {
                    "id": blocked.id,
                    "nickname": blocked.nickname,
                    "blockedAt": b.createdAt.isoformat(),
                }
            )

    return result
