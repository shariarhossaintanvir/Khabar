import React from 'react';
import { Home, Search, Clock, Heart, User, ShoppingBag } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';

export const MobileBottomNav: React.FC = () => {
  const {
    currentView,
    navigateTo,
    cartCount,
    total,
    isCartOpen,
    setIsCartOpen,
    inspectingFood,
    orders,
    favoriteRestaurantIds,
    formatBDT,
    t,
  } = useKhabar();

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  ).length;

  const showStickyBag =
    cartCount > 0 && currentView !== 'checkout' && !isCartOpen && !inspectingFood;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* Floating bag bar */}
      {showStickyBag && (
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm shadow-popover flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className="min-w-[24px] h-6 px-1.5 rounded-md bg-white/20 flex items-center justify-center text-xs font-medium tabular-nums">
                {cartCount}
              </span>
              <span>{t.viewBagBtn}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="tabular-nums font-semibold">{formatBDT(total)}</span>
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
            </div>
          </button>
        </div>
      )}

      {/* Main Bottom Bar */}
      <nav
        aria-label="Mobile navigation"
        className="bg-surface-50/95 backdrop-blur-sm border-t border-ink/10 px-1 py-1.5 flex items-center justify-around"
      >
        {[
          { id: 'home', label: t.navHome, icon: Home, activeAlso: undefined },
          { id: 'restaurants', label: t.navBrowse, icon: Search, activeAlso: 'restaurant-detail' },
          {
            id: 'orders',
            label: t.navOrders,
            icon: Clock,
            activeAlso: 'tracking',
            dot: activeOrdersCount > 0,
          },
          {
            id: 'favorites',
            label: t.navSaved,
            icon: Heart,
            count: favoriteRestaurantIds.length,
          },
          { id: 'profile', label: t.navAccount, icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = currentView === tab.id || currentView === tab.activeAlso;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => navigateTo(tab.id as any)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] py-1 px-2 rounded-xl transition-colors ${
                isActive ? 'text-brand-700 font-medium' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <div className="relative">
                <Icon className="w-[18px] h-[18px] stroke-[1.75]" />
                {tab.dot && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-brand-600" />
                )}
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-surface-100 border border-ink/15 text-ink text-[10px] font-medium tabular-nums flex items-center justify-center">
                    {tab.count}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
