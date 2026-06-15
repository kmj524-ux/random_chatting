/** 레이아웃 래퍼 */

import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import type { User } from '../../types';

interface LayoutProps {
  children: ReactNode;
  user: User | null;
  onlineCount: number;
  onEditProfile: () => void;
  onLogout: () => void;
}

export function Layout({
  children,
  user,
  onlineCount,
  onEditProfile,
  onLogout,
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header
        user={user}
        onlineCount={onlineCount}
        onEditProfile={onEditProfile}
        onLogout={onLogout}
      />
      <main className="flex-1 w-full">{children}</main>
      <Footer />
    </div>
  );
}
