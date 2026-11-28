import React, { useState, useEffect } from 'react';
import { ArrowRight, KeyRound, MapPin, MessageSquare, Phone, X } from 'lucide-react';
import { OrderRecord, useKhabar } from '../../context/KhabarContext';
import { StatusBadge } from '../shared/StatusBadge';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface OrderDetailsModalProps {
  order: OrderRecord | null;
  onClose: () => void;
  onAdvanceStatus: (orderId: string) => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  onAdvanceStatus,
}) => {
  const { formatBDT } = useKhabar();
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(order), onClose);

  if (!order) return null;

  const nextAction =
    order.status === 'PLACED' || order.status === 'CONFIRMED'
      ? 'Start preparing'
      : order.status === 'PREPARING'
      ? 'Hand over to rider'
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="kds-ticket-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="kds-ticket-title" className="font-mono text-base font-bold text-ink">
                #{order.id}
              </h2>
              <StatusBadge status={order.status} size="sm" />
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              {order.placedAt} · {order.paymentMethod}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close kitchen ticket" className="w-11 h-11 rounded-xl border border-border flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Customer */}
          <div className="p-3.5 rounded-xl bg-surface-warm border border-border flex items-start justify-between gap-3">
            <div className="text-xs sm:text-sm space-y-0.5">
              <p className="font-bold text-ink">{order.customerName}</p>
              <p className="text-ink-muted inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {order.customerPhone}
              </p>
              <p className="text-ink-muted inline-flex items-center gap-1 block">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {order.deliveryAddress}, {order.deliveryArea}
              </p>
            </div>
            {order.orderDeliveryOTP && (
              <div className="px-2.5 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-800 shrink-0 inline-flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" />
                <span className="font-mono">{order.orderDeliveryOTP}</span>
              </div>
            )}
          </div>

          {order.deliveryInstructions && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              <strong className="font-semibold">Customer note:</strong> {order.deliveryInstructions}
            </div>
          )}

          {/* Items */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-muted">Kitchen items</p>
            {order.items.map((item) => (
              <div key={item.id} className="p-3 rounded-xl border border-border bg-surface-50 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-bold text-ink">
                    <span className="inline-block px-2 py-0.5 rounded bg-ink text-surface-50 font-mono text-xs mr-2 tabular-nums">
                      {item.quantity}x
                    </span>
                    {item.menuItem.name}
                  </p>
                  {(item.selectedSize || item.selectedAddOns.length > 0) && (
                    <p className="text-xs text-ink-muted">
                      {[item.selectedSize, ...item.selectedAddOns.map((a) => a.name)].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {item.specialInstructions && (
                    <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-1 rounded">
                      Kitchen note: {item.specialInstructions}
                    </p>
                  )}
                </div>
                <span className="font-mono text-sm font-bold text-ink tabular-nums shrink-0">
                  {formatBDT(item.itemTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-border flex items-center justify-between text-sm font-bold text-ink">
            <span>Total billed</span>
            <span className="tabular-nums">{formatBDT(order.total)}</span>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-border bg-surface-warm flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[40px] px-4 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink">
            Close
          </button>
          {nextAction && (
            <button
              type="button"
              onClick={() => {
                onAdvanceStatus(order.id);
                onClose();
              }}
              className="min-h-[40px] px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 inline-flex items-center gap-1.5"
            >
              <span>{nextAction}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface ReplyReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reviewId: string;
  customerName: string;
  comment: string;
  onReply: (reviewId: string, replyText: string) => void;
}

export const ReplyReviewModal: React.FC<ReplyReviewModalProps> = ({
  isOpen,
  onClose,
  reviewId,
  customerName,
  comment,
  onReply,
}) => {
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setReplyText('');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (replyText.trim().length < 4) {
      setError('Enter a short response to the customer.');
      return;
    }
    onReply(reviewId, replyText.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reply-review-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 id="reply-review-title" className="text-base font-bold text-ink flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-700" />
            <span>Reply to {customerName}</span>
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="w-11 h-11 rounded-xl border border-border flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <blockquote className="p-3 rounded-xl bg-surface-warm border border-border text-xs text-ink-muted">
            "{comment}"
          </blockquote>
          <div>
            <label htmlFor="partner-reply-input" className="block text-xs font-semibold text-ink mb-1.5">
              Kitchen response
            </label>
            <textarea
              id="partner-reply-input"
              rows={3}
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Thank you for ordering with us..."
              className="w-full p-3 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
            />
            {error && <p className="text-xs text-red-700 mt-1">{error}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="min-h-[40px] px-4 rounded-xl border border-border text-xs font-semibold">Cancel</button>
            <button type="submit" className="min-h-[40px] px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700">Post reply</button>
          </div>
        </form>
      </div>
    </div>
  );
};
