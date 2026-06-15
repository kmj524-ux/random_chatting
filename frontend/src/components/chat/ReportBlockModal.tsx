/** 신고/차단 모달 */

import { useState } from 'react';
import { Button } from '../common/UI';

interface ReportBlockModalProps {
  open: boolean;
  partnerNickname: string;
  onClose: () => void;
  onReport: (reason: string) => Promise<void>;
  onBlock: () => Promise<void>;
}

export function ReportBlockModal({
  open,
  partnerNickname,
  onClose,
  onReport,
  onBlock,
}: ReportBlockModalProps) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleReport = async () => {
    if (!reason.trim()) return;
    setLoading(true);
    try {
      await onReport(reason.trim());
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async () => {
    setLoading(true);
    try {
      await onBlock();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#171719]/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-semibold mb-2">신고 및 차단</h3>
        <p className="text-sm text-label-alternative mb-4">
          {partnerNickname}님에 대한 조치를 선택하세요.
        </p>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="신고 사유를 입력하세요"
          className="w-full border border-line-neutral rounded-lg px-3 py-2 text-sm h-24 resize-none focus:outline-none focus:border-primary mb-4"
        />

        <div className="flex flex-col gap-2">
          <Button
            variant="primary"
            className="!w-full"
            onClick={handleReport}
            disabled={loading || !reason.trim()}
          >
            신고하기
          </Button>
          <Button variant="outline" className="!w-full" onClick={handleBlock} disabled={loading}>
            차단하기
          </Button>
          <Button variant="outline" className="!w-full" onClick={onClose}>
            취소
          </Button>
        </div>
      </div>
    </div>
  );
}
