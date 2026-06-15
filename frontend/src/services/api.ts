/** API 베이스 URL — Vite proxy 사용 시 상대 경로 */

import { getSessionId } from '../utils/session';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const sessionId = getSessionId();

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Session-Id': sessionId,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API 요청 실패');
  }

  return res.json();
}

export const api = {
  getMe: () => request<import('../types').User>('/api/users/me'),

  updateMe: (data: { nickname?: string; bio?: string }) =>
    request<import('../types').User>('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getOnlineCount: () =>
    request<{ onlineCount: number }>('/api/users/online'),

  getRooms: () =>
    request<import('../types').ChatRoomItem[]>('/api/rooms'),

  getMessages: (roomId: string) =>
    request<import('../types').ChatMessage[]>(`/api/rooms/${roomId}/messages`),

  getPartner: (roomId: string) =>
    request<import('../types').Partner>(`/api/rooms/${roomId}/partner`),

  report: (data: {
    reportedId: string;
    roomId?: string;
    reason: string;
  }) =>
    request<{ id: string; message: string }>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  block: (blockedId: string) =>
    request<{ message: string }>('/api/blocks', {
      method: 'POST',
      body: JSON.stringify({ blockedId }),
    }),
};
