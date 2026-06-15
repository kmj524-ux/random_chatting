"""WebSocket 연결 및 실시간 메시지 관리."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from typing import Any, Dict, Optional, Set

from fastapi import WebSocket


@dataclass
class ConnectedUser:
    """연결된 사용자 정보."""

    user_id: str
    session_id: str
    websocket: WebSocket
    room_id: Optional[str] = None


class ConnectionManager:
    """
    WebSocket 연결 관리자.

    - 사용자별 WebSocket 연결 추적
    - 채팅방 브로드캐스트
    - 온라인 사용자 수 집계
    """

    def __init__(self) -> None:
        # user_id -> ConnectedUser
        self._connections: Dict[str, ConnectedUser] = {}
        # room_id -> set of user_ids
        self._rooms: Dict[str, Set[str]] = {}

    @property
    def online_count(self) -> int:
        """현재 온라인 사용자 수."""
        return len(self._connections)

    async def connect(self, websocket: WebSocket, user_id: str, session_id: str) -> None:
        """WebSocket 연결 수립."""
        await websocket.accept()
        # 기존 연결이 있으면 교체
        if user_id in self._connections:
            old = self._connections[user_id]
            try:
                await old.websocket.close()
            except Exception:
                pass
        self._connections[user_id] = ConnectedUser(
            user_id=user_id,
            session_id=session_id,
            websocket=websocket,
        )

    def disconnect(self, user_id: str) -> None:
        """연결 해제."""
        user = self._connections.pop(user_id, None)
        if user and user.room_id:
            room_users = self._rooms.get(user.room_id, set())
            room_users.discard(user_id)
            if not room_users:
                self._rooms.pop(user.room_id, None)

    def get_connection(self, user_id: str) -> Optional[ConnectedUser]:
        """사용자 연결 조회."""
        return self._connections.get(user_id)

    def join_room(self, user_id: str, room_id: str) -> None:
        """채팅방 참가."""
        user = self._connections.get(user_id)
        if user:
            user.room_id = room_id
        if room_id not in self._rooms:
            self._rooms[room_id] = set()
        self._rooms[room_id].add(user_id)

    def leave_room(self, user_id: str) -> Optional[str]:
        """채팅방 퇴장. 이전 room_id 반환."""
        user = self._connections.get(user_id)
        if not user or not user.room_id:
            return None
        room_id = user.room_id
        user.room_id = None
        if room_id in self._rooms:
            self._rooms[room_id].discard(user_id)
            if not self._rooms[room_id]:
                self._rooms.pop(room_id, None)
        return room_id

    async def send_personal(self, user_id: str, message: dict[str, Any]) -> None:
        """특정 사용자에게 메시지 전송."""
        conn = self._connections.get(user_id)
        if conn:
            try:
                await conn.websocket.send_json(message)
            except Exception:
                self.disconnect(user_id)

    async def broadcast_room(
        self,
        room_id: str,
        message: dict[str, Any],
        exclude_user_id: Optional[str] = None,
    ) -> None:
        """채팅방 내 모든 사용자에게 브로드캐스트."""
        user_ids = self._rooms.get(room_id, set())
        for uid in user_ids:
            if uid != exclude_user_id:
                await self.send_personal(uid, message)

    async def broadcast_all(self, message: dict[str, Any]) -> None:
        """모든 온라인 사용자에게 브로드캐스트 (온라인 수 등)."""
        for uid in list(self._connections.keys()):
            await self.send_personal(uid, message)


# 전역 연결 관리자
manager = ConnectionManager()
