/** WebSocket 연결 및 실시간 이벤트 훅 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { User, WsMessage, WsOutgoing } from '../types';
import { getWebSocketUrl } from '../services/websocket';

interface UseWebSocketReturn {
  isConnected: boolean;
  user: User | null;
  onlineCount: number;
  matchingStatus: 'idle' | 'waiting' | 'matched';
  send: (msg: WsOutgoing) => void;
  lastMessage: WsMessage | null;
}

export function useWebSocket(onMessage?: (msg: WsMessage) => void): UseWebSocketReturn {
  const wsRef = useRef<WebSocket | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const [isConnected, setIsConnected] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [onlineCount, setOnlineCount] = useState(0);
  const [matchingStatus, setMatchingStatus] = useState<'idle' | 'waiting' | 'matched'>('idle');
  const [lastMessage, setLastMessage] = useState<WsMessage | null>(null);

  const send = useCallback((msg: WsOutgoing) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    let reconnectTimer: ReturnType<typeof setTimeout>;
    let pingTimer: ReturnType<typeof setInterval>;

    function connect() {
      const ws = new WebSocket(getWebSocketUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        pingTimer = setInterval(() => send({ type: 'ping' }), 30000);
      };

      ws.onclose = () => {
        setIsConnected(false);
        clearInterval(pingTimer);
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as WsMessage;
          setLastMessage(data);

          if (data.type === 'connected') {
            setUser(data.user);
            setOnlineCount(data.onlineCount);
          } else if (data.type === 'online_count') {
            setOnlineCount(data.count);
          } else if (data.type === 'matching') {
            setMatchingStatus(data.status === 'waiting' ? 'waiting' : 'idle');
          } else if (data.type === 'matched') {
            setMatchingStatus('matched');
          } else if (data.type === 'left_room') {
            setMatchingStatus('idle');
          }

          onMessageRef.current?.(data);
        } catch {
          // JSON 파싱 실패 무시
        }
      };
    }

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      clearInterval(pingTimer);
      wsRef.current?.close();
    };
  }, [send]);

  return { isConnected, user, onlineCount, matchingStatus, send, lastMessage };
}
