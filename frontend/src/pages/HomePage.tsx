/** 홈 페이지 — Figma '홈' 화면 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ASSETS, formatDate, formatTime } from '../constants/design';
import { api } from '../services/api';
import type { ChatRoomItem, WsMessage } from '../types';
import { Avatar, Button, UnreadBadge } from '../components/common/UI';

interface HomePageProps {
  nickname: string;
  matchingStatus: 'idle' | 'waiting' | 'matched';
  onStartMatch: () => void;
  onCancelMatch: () => void;
  wsMessage: WsMessage | null;
}

export function HomePage({
  nickname,
  matchingStatus,
  onStartMatch,
  onCancelMatch,
  wsMessage,
}: HomePageProps) {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<ChatRoomItem[]>([]);

  // 채팅방 목록 로드
  useEffect(() => {
    api.getRooms().then(setRooms).catch(console.error);
  }, []);

  // 매칭 성공 시 채팅 페이지로 이동
  useEffect(() => {
    if (wsMessage?.type === 'matched') {
      navigate(`/chat/${wsMessage.roomId}`);
    }
  }, [wsMessage, navigate]);

  return (
    <div className="max-w-container mx-auto px-5 py-9 flex flex-col gap-16">
      {/* Hero Section — Figma Section Header + CTA */}
      <section className="flex flex-col items-center gap-5">
        <div className="w-full text-left">
          <h1 className="text-[22px] md:text-[28px] font-semibold text-label-strong leading-snug tracking-tight">
            {nickname}님, 안녕하세요!
            <br />
            오늘은 어떤 친구를 만나게 될지 기대되는 아침이네요!
          </h1>
        </div>

        {/* Action Area — Figma Action Area/Action Area */}
        <div className="w-full max-w-[375px] bg-white rounded-t-xl flex flex-col items-center overflow-hidden">
          <p className="text-[22px] font-normal text-label-strong text-center pt-5 pb-2 tracking-tight">
            새로운 여정을 떠나볼까요?
          </p>

          <img
            src={ASSETS.heroIllustration}
            alt="채팅 일러스트"
            className="w-[166px] h-[174px] object-contain my-2"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />

          <div className="w-full p-5">
            {matchingStatus === 'waiting' ? (
              <div className="flex flex-col gap-3">
                <p className="text-center text-label-alternative text-sm animate-pulse">
                  상대를 찾고 있어요...
                </p>
                <Button variant="outline" className="!w-full" onClick={onCancelMatch}>
                  매칭 취소
                </Button>
              </div>
            ) : (
              <Button variant="primary" onClick={onStartMatch}>
                새로운 랜덤 대화 시작하기
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 채팅 목록 — Figma '대화했던 친구와 이어서 대화하기' */}
      <section className="flex flex-col gap-5">
        <h2 className="text-[22px] font-semibold text-label-strong tracking-tight">
          대화했던 친구와 이어서 대화하기
        </h2>

        {rooms.length === 0 ? (
          <p className="text-label-alternative text-[15px] px-4">
            아직 대화 기록이 없어요. 랜덤 대화를 시작해보세요!
          </p>
        ) : (
          <div className="flex flex-col gap-4 px-4">
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => navigate(`/chat/${room.id}`)}
                className="flex items-center gap-4 w-full text-left hover:bg-black/[0.02] rounded-lg p-2 -mx-2 transition-colors"
              >
                <Avatar seed={room.partnerAvatarSeed} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-xl font-semibold text-label-normal truncate">
                    {room.partnerNickname}
                  </p>
                  <p className="text-[15px] text-label-alternative truncate">
                    {room.lastMessage ?? (room.partnerBio || '대화를 시작해보세요')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="text-[15px] text-label-alternative">
                    {room.lastMessageAt
                      ? formatTime(room.lastMessageAt).includes(':')
                        ? formatTime(room.lastMessageAt)
                        : formatDate(room.lastMessageAt)
                      : ''}
                  </span>
                  <UnreadBadge count={room.unreadCount} />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
