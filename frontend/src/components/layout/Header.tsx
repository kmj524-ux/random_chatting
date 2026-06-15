/** GNB — Figma GNB/Wanted 컴포넌트 */

import { Link, useLocation } from 'react-router-dom';
import { ASSETS } from '../../constants/design';
import { Avatar, Button } from '../common/UI';
import type { User } from '../../types';

interface HeaderProps {
  user: User | null;
  onlineCount: number;
  onEditProfile: () => void;
  onLogout: () => void;
}

export function Header({ user, onlineCount, onEditProfile, onLogout }: HeaderProps) {
  const location = useLocation();

  const navLink = (path: string, label: string) => (
    <Link
      to={path}
      className={`text-[15px] font-semibold tracking-wide hover:opacity-80 ${
        location.pathname === path ? 'text-label-normal' : 'text-label-normal'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="w-full border-b border-line-alternative">
      <div className="max-w-container mx-auto px-5 py-3.5 flex items-center justify-between">
        {/* Leading: 로고 + 네비 */}
        <div className="flex items-center gap-6 md:gap-10">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img
              src={ASSETS.logoIcon}
              alt="한울타리"
              className="w-7 h-7 rounded-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <img
              src={ASSETS.logoText}
              alt="한울타리"
              className="h-[18px] hidden sm:block"
              onError={(e) => {
                (e.target as HTMLImageElement).outerHTML = '<span class="font-bold text-base">한울타리</span>';
              }}
            />
            <span className="font-bold text-base sm:hidden">한울타리</span>
          </Link>

          <nav className="flex items-center gap-6 md:gap-10">
            {navLink('/', '홈')}
            {navLink('/chat', '채팅')}
          </nav>
        </div>

        {/* Trailing: 액션 + 온라인 수 */}
        <div className="flex items-center gap-3 md:gap-4">
          <span className="hidden md:inline text-[13px] text-label-alternative">
            온라인 {onlineCount}명
          </span>
          <Button variant="outline" onClick={onEditProfile} className="hidden sm:inline-flex">
            내 정보 수정
          </Button>
          <Button variant="danger-text" onClick={onLogout} className="hidden sm:inline-flex border border-line-neutral rounded-lg">
            로그아웃
          </Button>
          <Avatar seed={user?.avatarSeed ?? 0} size="sm" />
        </div>
      </div>
    </header>
  );
}
