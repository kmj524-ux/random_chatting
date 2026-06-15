/** 프로필 수정 모달 */

import { useState } from 'react';
import type { User } from '../../types';
import { Button } from '../common/UI';

interface ProfileModalProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onSave: (data: { nickname: string; bio: string }) => Promise<void>;
}

export function ProfileModal({ open, user, onClose, onSave }: ProfileModalProps) {
  const [nickname, setNickname] = useState(user?.nickname ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSave({ nickname: nickname.trim(), bio: bio.trim() });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장 실패');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#171719]/50" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative bg-white rounded-2xl shadow-lg p-6 max-w-md w-full"
      >
        <h3 className="text-lg font-semibold mb-4">내 정보 수정</h3>

        <label className="block mb-4">
          <span className="text-sm text-label-alternative mb-1 block">닉네임</span>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={20}
            className="w-full border border-line-neutral rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            placeholder="닉네임 (2~20자)"
          />
        </label>

        <label className="block mb-4">
          <span className="text-sm text-label-alternative mb-1 block">한줄 소개</span>
          <input
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={100}
            className="w-full border border-line-neutral rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            placeholder="한줄 소개를 입력하세요"
          />
        </label>

        {error && <p className="text-danger text-sm mb-3">{error}</p>}

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" variant="primary" className="!w-auto" disabled={loading}>
            {loading ? '저장 중...' : '저장'}
          </Button>
        </div>
      </form>
    </div>
  );
}
