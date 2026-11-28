import React from 'react';

export interface ChartDataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  formattedValue?: string;
  tooltipInfo?: string;
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  data: ChartDataPoint[];
  type?: 'area' | 'bar';
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  timeframeOptions?: string[];
  selectedTimeframe?: string;
  onTimeframeChange?: (timeframe: string) => void;
  secondaryLabel?: string;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  data,
  type = 'bar',
  valuePrefix = '',
  valueSuffix = '',
  timeframeOptions,
  selectedTimeframe,
  onTimeframeChange,
  secondaryLabel,
  className = '',
}) => {
  const safeData = data.length > 0 ? data : [{ label: '—', value: 0 }];
  const maxVal = Math.max(...safeData.map((d) => Math.max(d.value, d.secondaryValue || 0)), 1);

  return (
    <section className={`rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-4 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">{title}</h2>
          {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <span className="w-2.5 h-2.5 rounded-sm bg-ink-subtle/40" aria-hidden="true" />
              {secondaryLabel}
            </span>
          )}
          {timeframeOptions && timeframeOptions.length > 0 && (
            <div className="flex items-center gap-1 bg-surface-warm p-1 rounded-xl border border-border">
              {timeframeOptions.map((opt) => {
                const active = selectedTimeframe === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onTimeframeChange?.(opt)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      active ? 'bg-surface-50 text-ink shadow-xs border border-border' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Responsive Clean Bar / Point Chart */}
      {type === 'area' ? (
        <div className="space-y-2">
          <div className="grid gap-2 items-end h-44 pt-4 px-1 border-b border-border" style={{ gridTemplateColumns: `repeat(${safeData.length}, minmax(0, 1fr))` }}>
            {safeData.map((point, idx) => {
              const pct = Math.max(8, Math.round((point.value / maxVal) * 100));
              const display = point.formattedValue || `${valuePrefix}${point.value.toLocaleString('en-IN')}${valueSuffix}`;
              return (
                <div key={`${point.label}-${idx}`} className="h-full flex flex-col justify-end items-center gap-1.5 group">
                  <span className="text-[11px] font-medium text-ink-muted tabular-nums truncate max-w-full">
                    {display}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end justify-center">
                    <div
                      title={`${point.label}: ${display}${point.tooltipInfo ? ` (${point.tooltipInfo})` : ''}`}
                      className="w-full rounded-t-lg bg-brand-600/85 hover:bg-brand-600 transition-colors"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid gap-2 px-1" style={{ gridTemplateColumns: `repeat(${safeData.length}, minmax(0, 1fr))` }}>
            {safeData.map((point, idx) => (
              <span key={`${point.label}-lbl-${idx}`} className="text-[11px] font-medium text-ink-muted text-center truncate">
                {point.label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {safeData.map((point, idx) => {
            const pct = Math.max(4, Math.round((point.value / maxVal) * 100));
            const display = point.formattedValue || `${valuePrefix}${point.value.toLocaleString('en-IN')}${valueSuffix}`;
            return (
              <div key={`${point.label}-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-ink truncate">{point.label}</span>
                  <span className="font-mono font-semibold text-ink tabular-nums shrink-0">{display}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-surface-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
