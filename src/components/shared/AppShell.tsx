import React, { useState } from 'react';
import { Globe, LogOut, Menu, Store, X } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeColor?: 'brand' | 'amber' | 'emerald' | 'rose';
}

interface AppShellProps {
  portal: 'admin' | 'partner' | 'rider';
  portalBadge: string;
  portalTitle: string;
  navItems: NavItemConfig[];
  activeNavId: string;
  onNavSelect: (id: string) => void;
  headerControls?: React.ReactNode;
  mobileBottomNavItems?: NavItemConfig[];
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  portalBadge,
  portalTitle,
  navItems,
  activeNavId,
  onNavSelect,
  headerControls,
  mobileBottomNavItems,
  children,
}) => {
  const { setPortalMode, language, toggleLanguage, authenticatedUser, logoutUser } = useKhabar();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileDrawerRef = useDialogA11y<HTMLDivElement>(mobileMenuOpen, () => setMobileMenuOpen(false));

  const getBadgeTone = (color?: NavItemConfig['badgeColor']) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'amber':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'rose':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-brand-50 text-brand-700 border-brand-200';
    }
  };

  const renderNavList = (closeDrawer?: () => void) => (
    <nav className="space-y-1" aria-label={portalTitle}>
      {navItems.map((item) => {
        const isActive = item.id === activeNavId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavSelect(item.id);
              closeDrawer?.();
            }}
            aria-current={isActive ? 'page' : undefined}
            className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-medium flex items-center justify-between gap-2.5 transition-colors ${isActive
                ? 'bg-ink text-surface-50 font-semibold'
                : 'text-ink-muted hover:text-ink hover:bg-surface-100'
              }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge !== 0 && item.badge !== '0' && (
              <span
                className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded border tabular-nums shrink-0 ${isActive ? 'bg-surface-50/15 text-surface-50 border-surface-50/20' : getBadgeTone(item.badgeColor)
                  }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-warm text-ink flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-border bg-surface-50">
        <div className="px-4 py-4 border-b border-border space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-lg font-extrabold tracking-tight text-ink">KHABAR</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              {portalBadge}
            </span>
          </div>
          <p className="text-xs font-medium text-ink-muted truncate">{portalTitle}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3">{renderNavList()}</div>

        <div className="p-3 border-t border-border space-y-2 bg-surface-warm/60">
          {authenticatedUser && (
            <div className="px-2 py-1 text-xs">
              <p className="font-semibold text-ink truncate">{authenticatedUser.name}</p>
              <p className="text-ink-muted truncate">{authenticatedUser.email}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPortalMode('customer')}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink hover:border-border-strong inline-flex items-center justify-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>
            <button
              type="button"
              onClick={() => {
                logoutUser();
                setPortalMode('customer');
              }}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-red-700 hover:bg-red-50 inline-flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-surface-50/95 backdrop-blur-sm border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open portal navigation"
              className="lg:hidden w-11 h-11 rounded-xl border border-border bg-surface-warm flex items-center justify-center text-ink shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-ink truncate">{portalTitle}</h1>
                <span className="lg:hidden text-[11px] font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 shrink-0">
                  {portalBadge}
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-ink-muted">
                {language === 'bn' ? 'লোকাল ডেমো অপারেশন পোর্টাল' : 'Local operational demo mode'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerControls}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-border bg-surface-warm text-xs font-semibold text-ink inline-flex items-center gap-1 hover:border-border-strong"
            >
              <Globe className="w-3.5 h-3.5 text-ink-muted" />
              <span>{language === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPortalMode('customer')}
              className="hidden sm:inline-flex lg:hidden items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className={`flex-1 p-4 sm:p-6 ${mobileBottomNavItems ? 'pb-24 lg:pb-8' : 'pb-10'}`}>
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-ink/45 flex justify-start"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Portal menu"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-surface-50 border-r border-border flex flex-col focus:outline-none"
          >
            <div className="px-4 py-4 border-b border-border flex items-center justify-between">
              <div>
                <p className="text-base font-extrabold text-ink">KHABAR</p>
                <p className="text-xs text-ink-muted">{portalBadge}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close portal menu"
                className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">{renderNavList(() => setMobileMenuOpen(false))}</div>
            <div className="p-3 border-t border-border grid grid-cols-2 gap-2 bg-surface-warm">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setPortalMode('customer');
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink inline-flex items-center justify-center gap-1.5"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logoutUser();
                  setPortalMode('customer');
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 inline-flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Mobile Bottom Navigation */}
      {mobileBottomNavItems && mobileBottomNavItems.length > 0 && (
        <nav
          aria-label="Mobile portal quick navigation"
          className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-surface-50/95 backdrop-blur-sm border-t border-border px-2 py-1.5 grid gap-1"
          style={{ gridTemplateColumns: `repeat(${mobileBottomNavItems.length}, minmax(0, 1fr))` }}
        >
          {mobileBottomNavItems.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavSelect(item.id)}
                className={`min-h-[46px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${isActive ? 'text-brand-700 bg-brand-50' : 'text-ink-muted hover:text-ink'
                  }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};
