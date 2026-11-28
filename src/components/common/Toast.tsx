import React from 'react';
import { useKhabar } from '../../context/KhabarContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast, dismissToast, isCartOpen, inspectingFood, currentView, cartCount, portalMode } = useKhabar();

  if (!toast) return null;

  const pinTop =
    isCartOpen ||
    Boolean(inspectingFood) ||
    currentView === 'checkout' ||
    portalMode === 'rider' ||
    (currentView === 'restaurant-detail' && cartCount > 0);

  const type = toast.type || 'success';

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 stroke-[1.75]" />,
    error: <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 stroke-[1.75]" />,
    info: <Info className="w-4 h-4 text-ink-light shrink-0 stroke-[1.75]" />,
  };

  const styles = {
    success: 'border-emerald-700/20 bg-surface-50 text-ink',
    error: 'border-rose-700/25 bg-rose-50 text-rose-950',
    info: 'border-ink/15 bg-surface-50 text-ink',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-auto right-3 sm:right-6 max-w-[calc(100vw-24px)] sm:max-w-sm z-[90] pointer-events-none ${
        pinTop ? 'top-3 sm:top-4' : 'bottom-[80px] md:bottom-6'
      }`}
    >
      <div
        className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-popover text-xs sm:text-sm font-medium ${styles[type]}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {icons[type]}
          <span className="leading-snug break-words">{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-100 shrink-0 transition-colors"
        >
          <X className="w-4 h-4 stroke-[1.5]" />
        </button>
      </div>
    </div>
  );
};
