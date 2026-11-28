import React from 'react';

export type StatusType =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'PICKED_UP'
  | 'ON_THE_WAY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'ACTIVE'
  | 'PENDING'
  | 'SUSPENDED'
  | 'CLOSED'
  | 'NEEDS_CHANGES'
  | 'APPROVED'
  | 'REJECTED'
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'SUCCESS'
  | 'PAID'
  | 'REFUNDED'
  | 'FAILED'
  | 'ONLINE'
  | 'OFFLINE'
  | 'BUSY'
  | 'IN_STOCK'
  | 'LOW_STOCK'
  | 'OUT_OF_STOCK';

interface StatusBadgeProps {
  status: StatusType | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  pulse?: boolean;
}

const STATUS_STYLE: Record<string, { label: string; badge: string; dot: string }> = {
  PLACED: { label: 'Placed', badge: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-600' },
  CONFIRMED: { label: 'Confirmed', badge: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-brand-600' },
  PREPARING: { label: 'Preparing', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-600' },
  READY: { label: 'Ready', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  PICKED_UP: { label: 'Picked up', badge: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-600' },
  ON_THE_WAY: { label: 'On the way', badge: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-brand-600' },
  DELIVERED: { label: 'Delivered', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  CANCELLED: { label: 'Cancelled', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600' },
  ACTIVE: { label: 'Active', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  ONLINE: { label: 'Online', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  OFFLINE: { label: 'Offline', badge: 'bg-surface-100 text-ink-muted border-border', dot: 'bg-ink-subtle' },
  BUSY: { label: 'On task', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-600' },
  PENDING: { label: 'Pending', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-600' },
  APPROVED: { label: 'Approved', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  REJECTED: { label: 'Rejected', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600' },
  SUSPENDED: { label: 'Suspended', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600' },
  CLOSED: { label: 'Closed', badge: 'bg-surface-100 text-ink-muted border-border', dot: 'bg-ink-subtle' },
  NEEDS_CHANGES: { label: 'Needs edits', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-600' },
  OPEN: { label: 'Open', badge: 'bg-brand-50 text-brand-700 border-brand-200', dot: 'bg-brand-600' },
  IN_PROGRESS: { label: 'In progress', badge: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-600' },
  RESOLVED: { label: 'Resolved', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  SUCCESS: { label: 'Success', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  PAID: { label: 'Paid', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  REFUNDED: { label: 'Refunded', badge: 'bg-surface-100 text-ink-muted border-border', dot: 'bg-ink-subtle' },
  FAILED: { label: 'Failed', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600' },
  IN_STOCK: { label: 'In stock', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-600' },
  LOW_STOCK: { label: 'Low stock', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-600' },
  OUT_OF_STOCK: { label: 'Out of stock', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  className = '',
}) => {
  const normStatus = (status || '').toUpperCase();
  const cfg = STATUS_STYLE[normStatus] || {
    label: status || 'Unknown',
    badge: 'bg-surface-100 text-ink-muted border-border',
    dot: 'bg-ink-subtle',
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-[11px]'
      : size === 'lg'
        ? 'px-3 py-1 text-xs'
        : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-semibold whitespace-nowrap ${cfg.badge} ${sizeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
};
