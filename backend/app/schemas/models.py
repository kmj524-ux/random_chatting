"""Pydantic 요청/응답 스키마."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class UserResponse(BaseModel):
    """사용자 정보 응답."""

    id: str
    nickname: str
    bio: str
    avatarSeed: int
    lastSeenAt: datetime


class UserUpdateRequest(BaseModel):
    """내 정보 수정 요청."""

    nickname: Optional[str] = Field(None, min_length=2, max_length=20)
    bio: Optional[str] = Field(None, max_length=100)


class MessageResponse(BaseModel):
    """메시지 응답."""

    id: str
    roomId: str
    senderId: str
    content: str
    createdAt: datetime


class ChatRoomResponse(BaseModel):
    """채팅방 목록 항목."""

    id: str
    partnerId: str
    partnerNickname: str
    partnerBio: str
    partnerAvatarSeed: int
    lastMessage: Optional[str] = None
    lastMessageAt: Optional[datetime] = None
    unreadCount: int = 0
    status: str


class ReportRequest(BaseModel):
    """신고 요청."""

    reportedId: str
    roomId: Optional[str] = None
    reason: str = Field(..., min_length=2, max_length=500)


class BlockRequest(BaseModel):
    """차단 요청."""

    blockedId: str


class OnlineStatsResponse(BaseModel):
    """온라인 통계."""

    onlineCount: int
