/** 공통 TypeScript 타입 정의 */

export interface User {
  id: string;
  nickname: string;
  bio: string;
  avatarSeed: number;
  lastSeenAt?: string;
}

export interface Partner extends User {
  roomStatus?: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderNickname?: string;
  content: string;
  createdAt: string;
}

export interface ChatRoomItem {
  id: string;
  partnerId: string;
  partnerNickname: string;
  partnerBio: string;
  partnerAvatarSeed: number;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
  status: string;
}

/** WebSocket 수신 메시지 타입 */
export type WsMessage =
  | { type: 'connected'; user: User; onlineCount: number }
  | { type: 'online_count'; count: number }
  | { type: 'matching'; status: 'waiting' | 'cancelled'; message?: string }
  | {
      type: 'matched';
      roomId: string;
      partner: Partner;
      systemMessage: string;
    }
  | { type: 'message'; message: ChatMessage }
  | { type: 'system'; content: string; timestamp: string }
  | {
      type: 'partner_left';
      content: string;
      systemMessage: string;
      timestamp: string;
    }
  | { type: 'left_room'; roomId: string }
  | { type: 'error'; message: string }
  | { type: 'pong' };

/** WebSocket 송신 메시지 타입 */
export type WsOutgoing =
  | { type: 'find_match' }
  | { type: 'cancel_match' }
  | { type: 'message'; roomId: string; content: string }
  | { type: 'leave_room'; roomId: string }
  | { type: 'ping' };
