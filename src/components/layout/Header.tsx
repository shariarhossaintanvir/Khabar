import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Search,
  ShoppingBag,
  Heart,
  ChevronDown,
  Bell,
  Globe,
  LayoutDashboard,
  ChefHat,
  Bike,
  User,
} from 'lucide-react';
import { useKhabar, PortalMode } from '../../context/KhabarContext';
import { FoodImage } from '../common/FoodImage';

export const Header: React.FC = () => {
  const {
    currentView,
    navigateTo,
    selectedLocation,
    setIsLocationModalOpen,
    searchQuery,
    setSearchQuery,
    cartCount,
    total,
    setIsCartOpen,
    favoriteRestaurantIds,
    formatBDT,
    language,
    toggleLanguage,
    t,
    portalMode,
    setPortalMode,
    user,
    setIsAuthModalOpen,
    setIsNotificationDrawerOpen,
    unreadNotificationsCount,
    restaurants,
    openRestaurantDetail,
  } = useKhabar();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isPortalDropdownOpen, setIsPortalDropdownOpen] = useState(false);
  const portalMenuRef = useRef<HTMLDivElement>(null);

  const isBn = language === 'bn';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPortalDropdownOpen(false);
        setIsSearchFocused(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (portalMenuRef.current && !portalMenuRef.current.contains(e.target as Node)) {
        setIsPortalDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const searchResults = searchQuery.trim()
    ? restaurants
      .filter(
        (r) =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.bengaliName.includes(searchQuery) ||
          r.cuisine.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
          r.menuItems.some(
            (m) =>
              m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              m.bengaliName.includes(searchQuery)
          )
      )
      .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateTo('restaurants');
      setIsSearchFocused(false);
    }
  };

  const portalOptions: { mode: PortalMode; label: string; icon: React.ReactNode; badge: string }[] = [
    {
      mode: 'customer',
      label: t.customerMode,
      icon: <ShoppingBag className="w-4 h-4 stroke-[1.5] text-ink-muted" />,
      badge: isBn ? 'ক্রেতা' : 'Storefront',
    },
    {
      mode: 'partner',
      label: t.kitchenMode,
      icon: <ChefHat className="w-4 h-4 stroke-[1.5] text-ink-muted" />,
      badge: isBn ? 'কিচেন' : 'KDS / Menu',
    },
    {
      mode: 'rider',
      label: t.riderMode,
      icon: <Bike className="w-4 h-4 stroke-[1.5] text-ink-muted" />,
      badge: isBn ? 'কুরিয়ার' : 'Courier',
    },
    {
      mode: 'admin',
      label: t.adminMode,
      icon: <LayoutDashboard className="w-4 h-4 stroke-[1.5] text-ink-muted" />,
      badge: isBn ? 'নিয়ন্ত্রণ' : 'Operations',
    },
  ];

  const locationDisplay = isBn
    ? selectedLocation.bengaliName
    : `${selectedLocation.name}, ${selectedLocation.city}`;

  return (
    <header className="sticky top-0 z-40 bg-surface-50/95 backdrop-blur-sm border-b border-ink/10">
      {/* Top utility strip */}
      <div className="bg-surface-100/80 border-b border-ink/10 px-3 sm:px-6 h-10 flex items-center">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2 min-w-0">
          {/* Deliver to address */}
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            aria-label={t.deliverTo}
            className="flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-ink hover:text-brand-700 transition-colors min-w-0 truncate"
          >
            <MapPin className="w-4 h-4 text-brand-600 shrink-0 stroke-[1.5]" />
            <span className="text-ink-muted hidden sm:inline shrink-0">{t.deliverTo}:</span>
            <span className="font-medium text-ink truncate">{locationDisplay}</span>
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted shrink-0 stroke-[1.5]" />
          </button>

          {/* Right tools: Language toggle & Portal switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-surface-50 border border-ink/15 text-ink hover:border-ink/30 transition-colors font-medium text-xs shrink-0"
              aria-label={language === 'en' ? 'Switch to Bangla' : 'Switch to English'}
            >
              <Globe className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
              <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
            </button>

            <div className="relative" ref={portalMenuRef}>
              <button
                type="button"
                onClick={() => setIsPortalDropdownOpen((o) => !o)}
                aria-expanded={isPortalDropdownOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-charcoal-900 text-white hover:bg-charcoal-800 transition-colors font-medium text-xs shrink-0"
              >
                <span className="hidden sm:inline text-white/70">{t.switchPortal}:</span>
                <span className="capitalize">
                  {portalMode === 'customer'
                    ? t.customerMode
                    : portalMode === 'partner'
                      ? t.kitchenMode
                      : portalMode === 'rider'
                        ? t.riderMode
                        : t.adminMode}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-white/70 stroke-[1.5]" />
              </button>

              {isPortalDropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-60 bg-surface-50 rounded-xl shadow-popover border border-ink/10 p-1.5 z-50"
                >
                  <div className="px-3 py-1.5 text-xs font-medium text-ink-muted">
                    {isBn ? 'অ্যাপ পোর্টাল পরিবর্তন' : 'Switch workspace'}
                  </div>
                  {portalOptions.map((opt) => (
                    <button
                      type="button"
                      role="menuitem"
                      key={opt.mode}
                      onClick={() => {
                        setPortalMode(opt.mode);
                        setIsPortalDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 min-h-[40px] rounded-lg text-left text-xs font-medium transition-colors ${portalMode === opt.mode
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-ink hover:bg-surface-100'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {opt.icon}
                        <span>{opt.label}</span>
                      </div>
                      <span className="text-[11px] text-ink-muted">{opt.badge}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Logo + Primary Links */}
        <div className="flex items-center gap-5 min-w-0">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-left min-h-[40px] shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bengali font-semibold text-lg shrink-0">
              খ
            </span>
            <div className="leading-none">
              <span className="font-display font-semibold text-lg text-ink block tracking-tight">
                {isBn ? 'খাবার' : 'Khabar'}
              </span>
              <span className="text-[11px] text-ink-muted block mt-0.5">
                {isBn ? 'Khabar · ঢাকা' : 'খাবার · Dhaka'}
              </span>
            </div>
          </button>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 text-sm">
            {[
              { id: 'home', label: t.navHome },
              { id: 'restaurants', label: t.navRestaurants, activeAlso: 'restaurant-detail' },
              { id: 'offers', label: t.navOffers },
              { id: 'reservations', label: t.navReservations },
            ].map((item) => {
              const isActive = currentView === item.id || currentView === item.activeAlso;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => navigateTo(item.id as any)}
                  className={`px-3 py-2 min-h-[36px] rounded-lg transition-colors font-medium ${isActive
                    ? 'bg-surface-100 text-brand-700'
                    : 'text-ink-light hover:text-ink hover:bg-surface-100/70'
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center Search (Tablet & Desktop) */}
        <div className="hidden md:flex flex-1 max-w-md mx-2 relative">
          <form onSubmit={handleSearchSubmit} className="w-full">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none stroke-[1.5]" />
              <input
                type="search"
                aria-label={t.searchPlaceholder}
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                className="w-full pl-9 pr-3 h-10 bg-surface-100 hover:bg-surface-200/70 focus:bg-surface-50 text-sm text-ink placeholder:text-ink-muted rounded-xl border border-ink/10 focus:border-brand-600 focus:outline-none transition-colors"
              />
            </div>
          </form>

          {isSearchFocused && searchResults.length > 0 && (
            <div className="absolute top-11 left-0 right-0 bg-surface-50 rounded-xl shadow-popover border border-ink/10 p-1.5 z-50">
              <span className="text-xs font-medium text-ink-muted px-2.5 py-1 block">
                {isBn ? 'রেস্তোরাঁ ও খাবার' : 'Matching kitchens'}
              </span>
              {searchResults.map((rest) => (
                <button
                  type="button"
                  key={rest.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    openRestaurantDetail(rest.id);
                    setIsSearchFocused(false);
                  }}
                  className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-surface-100 transition-colors text-left"
                >
                  <FoodImage src={rest.logo} alt={rest.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm text-ink block truncate">
                      {isBn ? rest.bengaliName : rest.name}
                    </span>
                    <span className="text-xs text-ink-muted truncate block">
                      {rest.cuisine.slice(0, 2).join(', ')} · {rest.deliveryTime}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-ink tabular-nums shrink-0">{rest.rating}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsNotificationDrawerOpen(true)}
            aria-label={isBn ? 'বিজ্ঞপ্তি' : 'Notifications'}
            className="relative w-11 h-11 rounded-xl text-ink-light hover:text-ink hover:bg-surface-100 flex items-center justify-center transition-colors"
          >
            <Bell className="w-[18px] h-[18px] stroke-[1.5]" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-brand-600 text-white rounded-full text-[10px] font-medium tabular-nums flex items-center justify-center">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('favorites')}
            aria-label={t.favoritesTitle}
            className="hidden sm:flex w-10 h-10 rounded-xl text-ink-light hover:text-ink hover:bg-surface-100 items-center justify-center transition-colors relative"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
            {favoriteRestaurantIds.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-600" />
            )}
          </button>

          {user.isLoggedIn ? (
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              aria-label={t.profile}
              className="flex items-center justify-center gap-2 px-2 sm:px-2.5 min-w-[44px] h-11 rounded-xl hover:bg-surface-100 text-ink transition-colors"
            >
              <span className="w-7 h-7 rounded-lg bg-charcoal-900 text-white flex items-center justify-center text-xs font-medium">
                {user.name.charAt(0)}
              </span>
              <span className="hidden sm:inline text-sm font-medium">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 h-11 rounded-xl bg-surface-100 hover:bg-surface-200 text-ink text-xs sm:text-sm font-medium transition-colors"
            >
              <User className="w-4 h-4 stroke-[1.5]" />
              <span>{t.signIn}</span>
            </button>
          )}

          {/* Bag button: never shows ৳50 when empty */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={t.bag}
            className="inline-flex items-center justify-center gap-2 px-3 sm:px-3.5 min-w-[44px] h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-xs sm:text-sm transition-colors"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
            {cartCount > 0 ? (
              <>
                <span className="tabular-nums hidden sm:inline">{formatBDT(total)}</span>
                <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-white/20 text-white font-medium text-xs tabular-nums flex items-center justify-center">
                  {cartCount}
                </span>
              </>
            ) : (
              <span className="hidden sm:inline">{isBn ? 'ব্যাগ' : 'Bag'}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
