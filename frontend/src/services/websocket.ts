/** WebSocket URL 생성 */

import { getSessionId } from '../utils/session';

export function getWebSocketUrl(): string {
  const sessionId = getSessionId();
  const wsBase = import.meta.env.VITE_WS_URL;

  if (wsBase) {
    return `${wsBase}/ws/${sessionId}`;
  }

  // 개발 환경: 현재 호스트 기준
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = window.location.host;
  return `${protocol}//${host}/ws/${sessionId}`;
}
