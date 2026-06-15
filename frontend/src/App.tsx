/** 앱 루트 — 라우팅 및 WebSocket 컨텍스트 */

import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ProfileModal } from './components/common/ProfileModal';
import { HomePage } from './pages/HomePage';
import { ChatPage } from './pages/ChatPage';
import { useWebSocket } from './hooks/useWebSocket';
import { api } from './services/api';
import { resetSession } from './utils/session';
import type { User } from './types';

function AppContent() {
  const [profileOpen, setProfileOpen] = useState(false);
  const [localUser, setLocalUser] = useState<User | null>(null);

  const { isConnected, user, onlineCount, matchingStatus, send, lastMessage } =
    useWebSocket();

  const currentUser = localUser ?? user;

  const handleEditProfile = () => {
    setProfileOpen(true);
  };

  const handleSaveProfile = async (data: { nickname: string; bio: string }) => {
    const updated = await api.updateMe(data);
    setLocalUser(updated);
  };

  const handleLogout = () => {
    resetSession();
    window.location.reload();
  };

  const handleStartMatch = useCallback(() => {
    send({ type: 'find_match' });
  }, [send]);

  const handleCancelMatch = useCallback(() => {
    send({ type: 'cancel_match' });
  }, [send]);

  const handleSendMessage = useCallback(
    (roomId: string, content: string) => {
      send({ type: 'message', roomId, content });
    },
    [send],
  );

  const handleLeaveRoom = useCallback(
    (roomId: string) => {
      send({ type: 'leave_room', roomId });
    },
    [send],
  );

  return (
    <Layout
      user={currentUser}
      onlineCount={onlineCount}
      onEditProfile={handleEditProfile}
      onLogout={handleLogout}
    >
      {!isConnected && (
        <div className="bg-primary/10 text-primary text-center text-sm py-2">
          서버에 연결 중...
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              nickname={currentUser?.nickname ?? '게스트'}
              matchingStatus={matchingStatus}
              onStartMatch={handleStartMatch}
              onCancelMatch={handleCancelMatch}
              wsMessage={lastMessage}
            />
          }
        />
        <Route
          path="/chat"
          element={
            <ChatPage
              userId={currentUser?.id ?? ''}
              wsMessage={lastMessage}
              onSendMessage={handleSendMessage}
              onLeaveRoom={handleLeaveRoom}
              onFindMatch={handleStartMatch}
            />
          }
        />
        <Route
          path="/chat/:roomId"
          element={
            <ChatPage
              userId={currentUser?.id ?? ''}
              wsMessage={lastMessage}
              onSendMessage={handleSendMessage}
              onLeaveRoom={handleLeaveRoom}
              onFindMatch={handleStartMatch}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ProfileModal
        open={profileOpen}
        user={currentUser}
        onClose={() => setProfileOpen(false)}
        onSave={handleSaveProfile}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
