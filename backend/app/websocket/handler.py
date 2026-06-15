"""WebSocket 이벤트 핸들러 — 매칭, 채팅, 입퇴장 알림."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import WebSocket, WebSocketDisconnect

from app.database import db
from app.services.matching import matching_service
from app.services.profanity import contains_profanity, filter_profanity
from app.websocket.manager import manager


async def _notify_online_count() -> None:
    """온라인 사용자 수 브로드캐스트."""
    await manager.broadcast_all(
        {"type": "online_count", "count": manager.online_count}
    )


async def _create_room(user1_id: str, user2_id: str) -> Any:
    """DB에 채팅방 생성."""
    return await db.chatroom.create(
        data={
            "user1Id": user1_id,
            "user2Id": user2_id,
            "status": "ACTIVE",
        }
    )


async def _get_partner_info(room: Any, current_user_id: str) -> dict[str, Any]:
    """상대방 정보 조회."""
    partner_id = room.user2Id if room.user1Id == current_user_id else room.user1Id
    partner = await db.user.find_unique(where={"id": partner_id})
    return {
        "id": partner.id,
        "nickname": partner.nickname,
        "bio": partner.bio,
        "avatarSeed": partner.avatarSeed,
        "lastSeenAt": partner.lastSeenAt.isoformat(),
    }


async def _handle_match(user_id: str) -> None:
    """랜덤 매칭 요청 처리."""
    conn = manager.get_connection(user_id)
    if not conn:
        return

    pair = await matching_service.join_queue(user_id, conn.session_id)

    if pair is None:
        await manager.send_personal(
            user_id,
            {"type": "matching", "status": "waiting", "message": "상대를 찾고 있어요..."},
        )
        return

    user1_id, user2_id = pair
    room = await _create_room(user1_id, user2_id)

    for uid in (user1_id, user2_id):
        manager.join_room(uid, room.id)
        partner_id = user2_id if uid == user1_id else user1_id
        partner = await db.user.find_unique(where={"id": partner_id})

        await manager.send_personal(
            uid,
            {
                "type": "matched",
                "roomId": room.id,
                "partner": {
                    "id": partner.id,
                    "nickname": partner.nickname,
                    "bio": partner.bio,
                    "avatarSeed": partner.avatarSeed,
                    "lastSeenAt": partner.lastSeenAt.isoformat(),
                },
                "systemMessage": "랜덤 상대와 연결되었어요.",
            },
        )

        # 상대방 입장 알림
        await manager.broadcast_room(
            room.id,
            {
                "type": "system",
                "content": f"{partner.nickname}님이 입장했어요.",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
            exclude_user_id=uid,
        )


async def _handle_message(user_id: str, payload: dict[str, Any]) -> None:
    """채팅 메시지 처리."""
    room_id = payload.get("roomId")
    content = (payload.get("content") or "").strip()

    if not room_id or not content:
        return

    if len(content) > 2000:
        await manager.send_personal(
            user_id,
            {"type": "error", "message": "메시지는 2000자 이하로 입력해주세요."},
        )
        return

    conn = manager.get_connection(user_id)
    if not conn or conn.room_id != room_id:
        return

    room = await db.chatroom.find_unique(where={"id": room_id})
    if not room or room.status != "ACTIVE":
        await manager.send_personal(
            user_id,
            {"type": "error", "message": "종료된 채팅방입니다."},
        )
        return

    # 욕설 필터링
    if contains_profanity(content):
        content = filter_profanity(content)

    message = await db.message.create(
        data={
            "roomId": room_id,
            "senderId": user_id,
            "content": content,
        }
    )

    sender = await db.user.find_unique(where={"id": user_id})

    msg_payload = {
        "type": "message",
        "message": {
            "id": message.id,
            "roomId": room_id,
            "senderId": user_id,
            "senderNickname": sender.nickname if sender else "",
            "content": content,
            "createdAt": message.createdAt.isoformat(),
        },
    }

    await manager.broadcast_room(room_id, msg_payload)


async def _handle_leave_room(user_id: str, room_id: Optional[str] = None) -> None:
    """채팅방 퇴장 처리."""
    conn = manager.get_connection(user_id)
    if not conn:
        return

    rid = room_id or conn.room_id
    if not rid:
        return

    room = await db.chatroom.find_unique(where={"id": rid})
    if room and room.status == "ACTIVE":
        await db.chatroom.update(
            where={"id": rid},
            data={"status": "ENDED", "endedAt": datetime.now(timezone.utc)},
        )

    user = await db.user.find_unique(where={"id": user_id})
    nickname = user.nickname if user else "상대방"

    manager.leave_room(user_id)

    await manager.broadcast_room(
        rid,
        {
            "type": "partner_left",
            "content": "상대방이 채팅을 나갔어요.",
            "systemMessage": f"{nickname}님이 퇴장했어요.",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
        exclude_user_id=user_id,
    )

    await manager.send_personal(
        user_id,
        {"type": "left_room", "roomId": rid},
    )


async def _handle_cancel_match(user_id: str) -> None:
    """매칭 대기 취소."""
    await matching_service.leave_queue(user_id)
    await manager.send_personal(
        user_id,
        {"type": "matching", "status": "cancelled"},
    )


async def websocket_endpoint(websocket: WebSocket, session_id: str) -> None:
    """
    WebSocket 메인 엔드포인트.

    클라이언트 메시지 타입:
    - find_match: 랜덤 매칭 시작
    - cancel_match: 매칭 취소
    - message: 채팅 메시지
    - leave_room: 채팅방 나가기
    - ping: 연결 유지
    """
    # 세션 ID로 사용자 조회 또는 생성
    user = await db.user.find_unique(where={"sessionId": session_id})

    if not user:
        from app.services.nickname import generate_avatar_seed, generate_nickname

        user = await db.user.create(
            data={
                "sessionId": session_id,
                "nickname": generate_nickname(),
                "bio": "",
                "avatarSeed": generate_avatar_seed(),
            }
        )

    # last_seen 갱신
    await db.user.update(
        where={"id": user.id},
        data={"lastSeenAt": datetime.now(timezone.utc)},
    )

    await manager.connect(websocket, user.id, session_id)

    # 연결 성공 + 사용자 정보 전송
    await websocket.send_json(
        {
            "type": "connected",
            "user": {
                "id": user.id,
                "nickname": user.nickname,
                "bio": user.bio,
                "avatarSeed": user.avatarSeed,
            },
            "onlineCount": manager.online_count,
        }
    )

    await _notify_online_count()

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await manager.send_personal(
                    user.id,
                    {"type": "error", "message": "잘못된 JSON 형식입니다."},
                )
                continue

            msg_type = data.get("type")

            if msg_type == "find_match":
                await _handle_match(user.id)
            elif msg_type == "cancel_match":
                await _handle_cancel_match(user.id)
            elif msg_type == "message":
                await _handle_message(user.id, data)
            elif msg_type == "leave_room":
                await _handle_leave_room(user.id, data.get("roomId"))
            elif msg_type == "ping":
                await manager.send_personal(user.id, {"type": "pong"})
            else:
                await manager.send_personal(
                    user.id,
                    {"type": "error", "message": f"알 수 없는 메시지 타입: {msg_type}"},
                )

    except WebSocketDisconnect:
        pass
    finally:
        # 정리: 매칭 큐 제거, 채팅방 퇴장 처리
        await matching_service.leave_queue(user.id)
        conn = manager.get_connection(user.id)
        if conn and conn.room_id:
            await _handle_leave_room(user.id, conn.room_id)
        manager.disconnect(user.id)
        await _notify_online_count()
