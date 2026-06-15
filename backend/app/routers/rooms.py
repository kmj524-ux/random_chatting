"""채팅방 REST API."""

from datetime import datetime

from fastapi import APIRouter, Header, HTTPException

from app.database import db
from app.schemas.models import ChatRoomResponse, MessageResponse

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


async def _get_user(session_id: str):
    user = await db.user.find_unique(where={"sessionId": session_id})
    if not user:
        raise HTTPException(status_code=401, detail="사용자를 찾을 수 없습니다.")
    return user


@router.get("", response_model=list[ChatRoomResponse])
async def list_rooms(x_session_id: str = Header(..., alias="X-Session-Id")):
    """대화했던 친구 목록 (채팅방 목록)."""
    user = await _get_user(x_session_id)

    rooms = await db.chatroom.find_many(
        where={"OR": [{"user1Id": user.id}, {"user2Id": user.id}]},
        order={"createdAt": "desc"},
        include={"messages": {"order_by": {"createdAt": "desc"}, "take": 1}},
    )

    result: list[ChatRoomResponse] = []
    for room in rooms:
        partner_id = room.user2Id if room.user1Id == user.id else room.user1Id
        partner = await db.user.find_unique(where={"id": partner_id})
        if not partner:
            continue

        last_msg = room.messages[0] if room.messages else None
        unread = 0
        if last_msg and last_msg.senderId != user.id and room.status == "ACTIVE":
            unread = 1

        result.append(
            ChatRoomResponse(
                id=room.id,
                partnerId=partner.id,
                partnerNickname=partner.nickname,
                partnerBio=partner.bio,
                partnerAvatarSeed=partner.avatarSeed,
                lastMessage=last_msg.content if last_msg else None,
                lastMessageAt=last_msg.createdAt if last_msg else room.createdAt,
                unreadCount=unread,
                status=room.status,
            )
        )

    return result


@router.get("/{room_id}/messages", response_model=list[MessageResponse])
async def get_messages(
    room_id: str,
    x_session_id: str = Header(..., alias="X-Session-Id"),
):
    """채팅방 메시지 히스토리."""
    user = await _get_user(x_session_id)

    room = await db.chatroom.find_unique(where={"id": room_id})
    if not room:
        raise HTTPException(status_code=404, detail="채팅방을 찾을 수 없습니다.")

    if user.id not in (room.user1Id, room.user2Id):
        raise HTTPException(status_code=403, detail="접근 권한이 없습니다.")

    messages = await db.message.find_many(
        where={"roomId": room_id},
        order={"createdAt": "asc"},
    )

    return [
        MessageResponse(
            id=m.id,
            roomId=m.roomId,
            senderId=m.senderId,
            content=m.content,
            createdAt=m.createdAt,
        )
        for m in messages
    ]


@router.get("/{room_id}/partner")
async def get_partner(
    room_id: str,
    x_session_id: str = Header(..., alias="X-Session-Id"),
):
    """채팅방 상대방 정보."""
    user = await _get_user(x_session_id)

    room = await db.chatroom.find_unique(where={"id": room_id})
    if not room:
        raise HTTPException(status_code=404, detail="채팅방을 찾을 수 없습니다.")

    partner_id = room.user2Id if room.user1Id == user.id else room.user1Id
    partner = await db.user.find_unique(where={"id": partner_id})
    if not partner:
        raise HTTPException(status_code=404, detail="상대방을 찾을 수 없습니다.")

    return {
        "id": partner.id,
        "nickname": partner.nickname,
        "bio": partner.bio,
        "avatarSeed": partner.avatarSeed,
        "lastSeenAt": partner.lastSeenAt.isoformat(),
        "roomStatus": room.status,
    }
