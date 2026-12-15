import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  details?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = 'Keep',
  tone = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-[#E2E8F0] bg-[#FAFBFE]">
          <div className="flex items-center gap-2.5">
            {tone === 'danger' && (
              <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" aria-hidden="true" />
            )}
            <h3
              id="confirm-dialog-title"
              className="font-display text-lg font-semibold text-[#0F172A]"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-[#475569] leading-relaxed">{description}</p>
          {details && details.length > 0 && (
            <ul className="space-y-1.5 border-t border-[#E2E8F0] pt-3 text-sm text-[#0F172A]">
              {details.map((line, index) => (
                <li key={index} className="flex items-center justify-between gap-4">
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F6F7FB] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] bg-white hover:bg-[#EEF2F7] border border-[#CBD5E1] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-semibold text-white rounded-xl shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 ${
              tone === 'danger'
                ? 'bg-gradient-to-r from-[#DC2626] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#991B1B] shadow-red-700/20'
                : 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#0D625B] hover:to-[#0F766E] shadow-teal-700/20'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
