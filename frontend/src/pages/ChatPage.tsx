/** 채팅 페이지 — Figma '채팅' / '채팅 나가기' 화면 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatLastSeen, formatTime } from '../constants/design';
import { api } from '../services/api';
import type { ChatMessage, Partner, WsMessage } from '../types';
import { Avatar, Button, ConfirmModal } from '../components/common/UI';
import { ReportBlockModal } from '../components/chat/ReportBlockModal';

interface ChatPageProps {
  userId: string;
  wsMessage: WsMessage | null;
  onSendMessage: (roomId: string, content: string) => void;
  onLeaveRoom: (roomId: string) => void;
  onFindMatch: () => void;
}

export function ChatPage({
  userId,
  wsMessage,
  onSendMessage,
  onLeaveRoom,
  onFindMatch,
}: ChatPageProps) {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [partner, setPartner] = useState<Partner | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [roomEnded, setRoomEnded] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [connectedDate] = useState(() =>
    new Date().toISOString().split('T')[0],
  );

  const isActive = partner?.roomStatus === 'ACTIVE' && !roomEnded;

  // 채팅방 데이터 로드
  useEffect(() => {
    if (!roomId) return;

    Promise.all([api.getPartner(roomId), api.getMessages(roomId)])
      .then(([p, msgs]) => {
        setPartner(p);
        setMessages(msgs);
        setRoomEnded(p.roomStatus === 'ENDED');
      })
      .catch(() => navigate('/'));
  }, [roomId, navigate]);

  // WebSocket 실시간 메시지 처리
  useEffect(() => {
    if (!wsMessage || !roomId) return;

    if (wsMessage.type === 'message' && wsMessage.message.roomId === roomId) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === wsMessage.message.id)) return prev;
        return [...prev, wsMessage.message];
      });
    }

    if (wsMessage.type === 'partner_left') {
      setRoomEnded(true);
    }

    if (wsMessage.type === 'matched' && wsMessage.roomId !== roomId) {
      navigate(`/chat/${wsMessage.roomId}`);
    }
  }, [wsMessage, roomId, navigate]);

  // 스크롤 하단 이동
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(() => {
    if (!roomId || !input.trim() || !isActive) return;
    onSendMessage(roomId, input.trim());
    setInput('');
  }, [roomId, input, isActive, onSendMessage]);

  const handleLeave = () => {
    if (!roomId) return;
    onLeaveRoom(roomId);
    setShowLeaveModal(false);
    navigate('/');
  };

  const handleReport = async (reason: string) => {
    if (!partner || !roomId) return;
    await api.report({ reportedId: partner.id, roomId, reason });
    alert('신고가 접수되었습니다.');
  };

  const handleBlock = async () => {
    if (!partner) return;
    await api.block(partner.id);
    alert('사용자를 차단했습니다.');
    if (roomId) onLeaveRoom(roomId);
    navigate('/');
  };

  if (!roomId) {
    return (
      <div className="max-w-container mx-auto px-5 py-12 text-center">
        <p className="text-label-alternative mb-4">진행 중인 채팅이 없습니다.</p>
        <Button variant="primary" className="!w-auto mx-auto" onClick={onFindMatch}>
          새로운 랜덤 대화 시작하기
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-container mx-auto px-5 py-6 flex flex-col gap-3">
      {/* 상단 네비 — Figma ← 친구 목록 / 채팅 나가기 */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="text-base font-semibold text-label-alternative hover:opacity-80"
        >
          ← 친구 목록
        </Link>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowReportModal(true)}
            className="text-sm text-label-alternative hover:opacity-80 hidden sm:block"
          >
            신고/차단
          </button>
          <button
            onClick={() => setShowLeaveModal(true)}
            className="text-base font-semibold text-danger-leave hover:opacity-80"
          >
            채팅 나가기
          </button>
        </div>
      </div>

      {/* 프로필 헤더 — Figma Section Header */}
      {partner && (
        <div className="flex items-center gap-3 px-1">
          <Avatar seed={partner.avatarSeed} size="lg" />
          <div>
            <h2 className="text-[22px] font-semibold text-label-strong tracking-tight">
              {partner.nickname}
            </h2>
            {partner.bio && (
              <p className="text-[13px] text-label-alternative">
                <span className="font-semibold">한줄 소개</span> {partner.bio}
              </p>
            )}
            {partner.lastSeenAt && (
              <p className="text-[13px] text-label-alternative">
                {formatLastSeen(partner.lastSeenAt)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 채팅 영역 — Figma ChatDiv */}
      <div className="border border-[rgba(136,136,136,0.16)] rounded-[10px] py-3 px-4 min-h-[280px] max-h-[400px] overflow-y-auto flex flex-col gap-1.5">
        {/* 연결 시스템 메시지 */}
        <div className="text-center text-[14px] text-[rgba(101,101,101,0.8)] my-2">
          <p>{connectedDate}</p>
          <p>랜덤 상대와 연결되었어요.</p>
        </div>

        {messages.map((msg) => {
          const isMine = msg.senderId === userId;
          return (
            <div
              key={msg.id}
              className={`flex ${isMine ? 'justify-end' : 'justify-start'} items-end gap-1`}
            >
              {!isMine && (
                <div
                  className="bg-chat-bubble rounded-[9px] px-2 py-2 max-w-[75%] text-[13px] text-black leading-snug"
                >
                  {msg.content}
                </div>
              )}
              {isMine && (
                <>
                  <span className="text-[10px] text-[rgba(101,101,101,0.8)] shrink-0">
                    {formatTime(msg.createdAt)}
                  </span>
                  <div
                    className="bg-chat-bubble rounded-[9px] px-2 py-2 max-w-[75%] text-[13px] text-black leading-snug"
                  >
                    {msg.content}
                  </div>
                </>
              )}
              {!isMine && (
                <span className="text-[10px] text-[rgba(101,101,101,0.8)] shrink-0">
                  {formatTime(msg.createdAt)}
                </span>
              )}
            </div>
          );
        })}

        {roomEnded && (
          <p className="text-center text-[14px] text-[rgba(101,101,101,0.8)] mt-2">
            상대방이 채팅을 나갔어요.
          </p>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 입력 영역 — Figma Input */}
      <div
        className={`rounded-xl p-3 flex flex-col gap-3 ${
          isActive ? 'bg-white border border-line-neutral' : 'bg-interaction-disable'
        }`}
      >
        {isActive ? (
          <>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 2000))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="메시지를 입력하세요"
              className="w-full resize-none bg-transparent text-base focus:outline-none min-h-[60px]"
              rows={3}
            />
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-label-disable opacity-75">
                {input.length}/2000
              </span>
              <Button
                variant="text"
                onClick={handleSend}
                disabled={!input.trim()}
                className={!input.trim() ? '!text-label-disable' : '!text-primary'}
              >
                보내기
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-base text-black/20 px-1">
              채팅을 나간 상대와는 이야기 할 수 없어요.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-label-disable opacity-75">0/2000</span>
              <span className="text-base font-semibold text-label-disable">보내기</span>
            </div>
            <Button variant="primary" className="mt-2" onClick={onFindMatch}>
              새로운 상대 찾기
            </Button>
          </>
        )}
      </div>

      {/* 나가기 확인 모달 — Figma 채팅 나가기 */}
      <ConfirmModal
        open={showLeaveModal}
        title="정말로 채팅을 나가시겠어요?"
        description="채팅을 나가면 현재 대화 중인 상대와 다시 대화할 수 없어요. 😥"
        confirmText="나가기"
        cancelText="그대로 있기"
        onConfirm={handleLeave}
        onCancel={() => setShowLeaveModal(false)}
      />

      <ReportBlockModal
        open={showReportModal}
        partnerNickname={partner?.nickname ?? ''}
        onClose={() => setShowReportModal(false)}
        onReport={handleReport}
        onBlock={handleBlock}
      />
    </div>
  );
}
