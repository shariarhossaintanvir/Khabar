import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: string | number;
    isPositive: boolean;
    label?: string;
  };
  sparkline?: number[];
  subtext?: string;
  accent?: 'brand' | 'emerald' | 'blue' | 'amber' | 'purple';
  className?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  subtext,
  accent = 'brand',
  className = '',
  onClick,
}) => {
  const iconTone =
    accent === 'emerald'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : accent === 'amber'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : accent === 'blue'
      ? 'bg-sky-50 text-sky-700 border-sky-200'
      : 'bg-brand-50 text-brand-700 border-brand-200';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 flex flex-col justify-between gap-3 ${
        onClick ? 'hover:border-border-strong transition-colors cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted truncate">{title}</p>
          <p className="text-2xl font-bold text-ink tabular-nums mt-1">{value}</p>
        </div>
        <span className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${iconTone}`}>
          {icon}
        </span>
      </div>

      {(trend || subtext) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
                trend.isPositive ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {trend.isPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              <span>{trend.value}</span>
              {trend.label && <span className="font-normal text-ink-muted ml-1">{trend.label}</span>}
            </span>
          )}
          {subtext && <span className="text-ink-subtle truncate">{subtext}</span>}
        </div>
      )}
    </Tag>
  );
};
