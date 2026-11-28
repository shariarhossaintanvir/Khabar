import React from 'react';
import { Bell, CheckCheck, Info, ReceiptText, Tag, X } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export const NotificationDrawer: React.FC = () => {
  const {
    isNotificationDrawerOpen,
    setIsNotificationDrawerOpen,
    notifications,
    markAllNotificationsRead,
    unreadNotificationsCount,
    navigateTo,
    language,
  } = useKhabar();

  const isBn = language === 'bn';
  const drawerRef = useDialogA11y<HTMLDivElement>(
    isNotificationDrawerOpen,
    () => setIsNotificationDrawerOpen(false)
  );

  if (!isNotificationDrawerOpen) return null;

  const getIcon = (type: 'ORDER' | 'PROMO' | 'SYSTEM') => {
    switch (type) {
      case 'ORDER':
        return <ReceiptText className="w-4 h-4 text-brand-700" />;
      case 'PROMO':
        return <Tag className="w-4 h-4 text-emerald-700" />;
      default:
        return <Info className="w-4 h-4 text-ink-muted" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40"
      onClick={() => setIsNotificationDrawerOpen(false)}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notifications-drawer-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-surface-50 border-l border-border shadow-floating flex flex-col focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-brand-700" />
            <div>
              <h2 id="notifications-drawer-title" className="text-base font-bold text-ink">
                {isBn ? 'নোটিফিকেশন' : 'Notifications'}
              </h2>
              <p className="text-xs text-ink-muted tabular-nums">
                {isBn
                  ? `${unreadNotificationsCount}টি অপঠিত বার্তা`
                  : `${unreadNotificationsCount} unread updates`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsNotificationDrawerOpen(false)}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close notifications'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {unreadNotificationsCount > 0 && (
          <div className="px-5 py-2.5 border-b border-border bg-surface-warm flex justify-end">
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline min-h-[32px]"
            >
              <CheckCheck className="w-4 h-4" />
              <span>{isBn ? 'সব পঠিত হিসেবে চিহ্নিত করুন' : 'Mark all as read'}</span>
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-warm">
          {notifications.map((notif) => (
            <button
              key={notif.id}
              type="button"
              onClick={() => {
                if (notif.actionView) navigateTo(notif.actionView);
                setIsNotificationDrawerOpen(false);
              }}
              className={`w-full text-left p-4 rounded-xl border transition-colors ${notif.isRead
                ? 'bg-surface-50 border-border'
                : 'bg-brand-50/40 border-brand-200'
                }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-surface-100 border border-border flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(notif.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-ink leading-snug">{notif.title}</p>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-brand-600 shrink-0 mt-1.5" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">{notif.message}</p>
                  <p className="text-[11px] text-ink-subtle mt-1.5">{notif.time}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
