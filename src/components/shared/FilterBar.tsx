import React from 'react';
import { Search, X } from 'lucide-react';

export interface FilterChipItem {
  id: string;
  label: string;
  count?: number;
}

interface FilterBarProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filterChips?: FilterChipItem[];
  activeChip?: string;
  onChipSelect?: (id: string) => void;
  actionButton?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  };
  children?: React.ReactNode;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  filterChips,
  activeChip,
  onChipSelect,
  actionButton,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full min-h-[42px] pl-10 pr-9 rounded-xl border border-border bg-surface-50 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-brand-600"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {children}
          {actionButton && (
            <button
              type="button"
              onClick={actionButton.onClick}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-colors"
            >
              {actionButton.icon}
              <span>{actionButton.label}</span>
            </button>
          )}
        </div>
      </div>

      {filterChips && filterChips.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {filterChips.map((chip) => {
            const active = activeChip === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => onChipSelect?.(chip.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-ink text-surface-50 border-ink'
                    : 'bg-surface-50 text-ink-muted border-border hover:text-ink hover:border-border-strong'
                }`}
              >
                <span>{chip.label}</span>
                {chip.count !== undefined && (
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.5 rounded tabular-nums ${
                      active ? 'bg-surface-50/15 text-surface-50' : 'bg-surface-100 text-ink-muted'
                    }`}
                  >
                    {chip.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
