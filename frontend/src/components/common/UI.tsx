/** 공통 UI 컴포넌트 */

import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'text' | 'danger-text';
  children: ReactNode;
}

/** Figma Button/Button 컴포넌트 */
export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-medium transition-opacity disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-primary text-white text-base font-semibold px-7 py-3 rounded-xl w-full hover:opacity-90',
    outline:
      'border border-line-neutral text-label-normal text-[13px] px-3.5 py-1.5 rounded-lg hover:bg-black/[0.03]',
    text: 'text-primary text-base font-semibold px-1 py-1 hover:opacity-80',
    'danger-text': 'text-danger text-[13px] px-3.5 py-1.5 hover:opacity-80',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

/** 아바타 컴포넌트 — Figma Avatar/Avatar */
interface AvatarProps {
  seed?: number;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const AVATAR_SIZES = { sm: 'w-6 h-6', md: 'w-[54px] h-[54px]', lg: 'w-20 h-20' };

export function Avatar({ seed = 0, src, size = 'md', className = '' }: AvatarProps) {
  const colors = ['#0066FF', '#0048FF', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];
  const bg = colors[seed % colors.length];

  if (src) {
    return (
      <img
        src={src}
        alt="프로필"
        className={`${AVATAR_SIZES[size]} rounded-full object-cover border border-line-alternative ${className}`}
      />
    );
  }

  return (
    <div
      className={`${AVATAR_SIZES[size]} rounded-full flex items-center justify-center text-white text-sm font-semibold border border-line-alternative ${className}`}
      style={{ backgroundColor: bg }}
    >
      {(seed % 10) + 1}
    </div>
  );
}

/** 읽지 않은 메시지 뱃지 */
export function UnreadBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary-badge/10 text-primary-badge text-sm font-medium">
      {count}
    </span>
  );
}

/** 모달 오버레이 — Figma 채팅 나가기 확인 */
interface ModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  cancelText: string;
  confirmVariant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#171719]/50" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-lg p-5 max-w-[400px] w-full">
        <h3 className="text-lg font-semibold text-label-strong mb-2">{title}</h3>
        <p className="text-[15px] text-label-alternative leading-relaxed mb-6 whitespace-pre-line">
          {description}
        </p>
        <div className="flex justify-end gap-4">
          <button
            onClick={onConfirm}
            className="text-danger-leave font-semibold text-base hover:opacity-80"
          >
            {confirmText}
          </button>
          <button
            onClick={onCancel}
            className="text-label-alternative font-semibold text-base hover:opacity-80"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
}
