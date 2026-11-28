import React, { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  requireReason?: boolean;
  reasonPlaceholder?: string;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
  requireReason = false,
  reasonPlaceholder = 'Enter a short reason...',
  onConfirm,
  onCancel,
}) => {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onCancel);

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setReasonError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (requireReason && reason.trim().length < 3) {
      setReasonError('Please enter a short reason (at least 3 characters).');
      return;
    }
    onConfirm(requireReason ? reason.trim() : undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45"
      onClick={onCancel}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${isDestructive
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-brand-50 text-brand-700 border-brand-200'
                  }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <h2 id="confirm-dialog-title" className="text-base font-bold text-ink">
                  {title}
                </h2>
                <p id="confirm-dialog-desc" className="text-sm text-ink-muted mt-1 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCancel}
              aria-label="Close confirmation"
              className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {requireReason && (
            <div>
              <label htmlFor="confirm-reason" className="sr-only">
                Reason
              </label>
              <textarea
                id="confirm-reason"
                rows={2}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (reasonError) setReasonError(null);
                }}
                placeholder={reasonPlaceholder}
                className="w-full p-3 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              />
              {reasonError && <p className="text-xs text-red-700 mt-1">{reasonError}</p>}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-border bg-surface-50 text-sm font-semibold text-ink hover:border-border-strong transition-colors"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors ${isDestructive ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-600 hover:bg-brand-700'
                }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
