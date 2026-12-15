import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface NotificationState {
  id: number;
  type: 'success' | 'error';
  title: string;
  message: string;
}

interface NotificationBannerProps {
  notification: NotificationState | null;
  onDismiss: () => void;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notification,
  onDismiss,
}) => {
  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-2xl border shadow-sm px-4 py-3.5 flex items-start justify-between gap-3 transition-opacity duration-150 ${
        isSuccess
          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
          : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {isSuccess ? (
          <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold">{notification.title}</p>
          <p className="text-sm opacity-90 mt-0.5 leading-relaxed">{notification.message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-current opacity-60 hover:opacity-100 p-1 rounded-md transition-opacity shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
