"""랜덤 매칭 큐 관리 서비스."""

from __future__ import annotations

import asyncio
from collections import deque
from dataclasses import dataclass, field
from typing import Deque, Dict, Optional, Set


@dataclass
class MatchQueueEntry:
    """매칭 대기열 항목."""

    user_id: str
    session_id: str


class MatchingService:
    """
    랜덤 1:1 매칭 큐.

    - FIFO 방식으로 두 사용자를 페어링
    - 차단 관계가 있는 사용자는 매칭하지 않음
    """

    def __init__(self) -> None:
        self._queue: Deque[MatchQueueEntry] = deque()
        self._waiting_user_ids: Set[str] = set()
        self._lock = asyncio.Lock()

    async def join_queue(self, user_id: str, session_id: str) -> Optional[tuple[str, str]]:
        """
        매칭 큐에 참가.

        Returns:
            매칭 성공 시 (user1_id, user2_id) 튜플, 대기 중이면 None
        """
        async with self._lock:
            if user_id in self._waiting_user_ids:
                return None

            blocked_pairs = await self._get_blocked_set(user_id)

            # 큐에서 차단되지 않은 상대 찾기
            partner: Optional[MatchQueueEntry] = None
            requeue: Deque[MatchQueueEntry] = deque()

            while self._queue:
                candidate = self._queue.popleft()
                if candidate.user_id == user_id:
                    continue
                if candidate.user_id in blocked_pairs:
                    requeue.append(candidate)
                    continue
                partner = candidate
                break

            # 매칭되지 않은 항목 다시 큐에
            self._queue.extendleft(reversed(requeue))

            if partner:
                self._waiting_user_ids.discard(partner.user_id)
                return (partner.user_id, user_id)

            # 상대 없음 — 대기열 등록
            self._queue.append(MatchQueueEntry(user_id=user_id, session_id=session_id))
            self._waiting_user_ids.add(user_id)
            return None

    async def leave_queue(self, user_id: str) -> None:
        """매칭 큐에서 제거."""
        async with self._lock:
            self._waiting_user_ids.discard(user_id)
            self._queue = deque(e for e in self._queue if e.user_id != user_id)

    def is_waiting(self, user_id: str) -> bool:
        """대기 중 여부."""
        return user_id in self._waiting_user_ids

    async def _get_blocked_set(self, user_id: str) -> Set[str]:
        """차단 관계 사용자 ID 집합 (lazy import로 순환 참조 방지)."""
        from app.database import db

        blocks = await db.block.find_many(
            where={"OR": [{"blockerId": user_id}, {"blockedId": user_id}]}
        )
        result: Set[str] = set()
        for block in blocks:
            if block.blockerId == user_id:
                result.add(block.blockedId)
            else:
                result.add(block.blockerId)
        return result


# 전역 매칭 서비스 인스턴스
matching_service = MatchingService()
