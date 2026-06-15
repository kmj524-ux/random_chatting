/** Figma 디자인 토큰 및 에셋 경로 */

export const ASSETS = {
  logoIcon: '/assets/logo-icon.png',
  logoText: '/assets/logo-text.png',
  heroIllustration: '/assets/hero-illustration.png',
  defaultAvatar: '/assets/default-avatar.png',
} as const;

/** 아바타 시드 기반 색상 (Figma 기본 아바타 대체) */
const AVATAR_COLORS = [
  '#0066FF', '#0048FF', '#FF4242', '#10B981', '#F59E0B',
  '#8B5CF6', '#EC4899', '#06B6D4',
];

export function getAvatarColor(seed: number): string {
  return AVATAR_COLORS[seed % AVATAR_COLORS.length];
}

/** 날짜/시간 포맷 */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '.').replace(/\.$/, '');
}

export function formatLastSeen(iso: string): string {
  return `마지막 접속 ${formatDate(iso)}`;
}
