import React, { useState } from 'react';
import {
  Star,
  Clock,
  Bike,
  MapPin,
  Heart,
  Share2,
  Plus,
  Search,
  Flame,
  Calendar,
  MessageSquare,
  ArrowLeft,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { MenuItem, Restaurant } from '../../data/khabarData';
import { getRestaurantOutlet, restaurantPath } from '../../data/restaurantRoutes';
import { scoreMenuItem } from '../../utils/searchCatalog';
import { getRestockDisplayState, useNowTick } from '../../utils/restockTiming';
import { FoodImage } from '../common/FoodImage';
import { FREE_DELIVERY_THRESHOLD, resolveDeliveryPricing } from '../../security/orderEngine';

export const RestaurantDetailView: React.FC = () => {
  const { restaurantRoute, restaurants, activeRestaurant, catalogLoading, language, navigateTo } = useKhabar();
  const isBn = language === 'bn';
  const restaurant = restaurantRoute?.restaurantId
    ? restaurants.find(({ id }) => id === restaurantRoute.restaurantId)
    : activeRestaurant;
  const outlet = restaurant && getRestaurantOutlet(restaurant.id);
  const outletSlug = restaurantRoute?.outletSlug;

  if (!restaurant || (outletSlug && outlet?.slug !== outletSlug)) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="text-xl font-semibold">
          {catalogLoading ? (isBn ? 'মেনু লোড হচ্ছে' : 'Loading menu') : (isBn ? 'রেস্তোরাঁ বা শাখা পাওয়া যায়নি' : 'Restaurant or outlet not found')}
        </h1>
        {!catalogLoading && (
          <button type="button" className="mt-4 underline" onClick={() => navigateTo('restaurants')}>
            {isBn ? 'রেস্তোরাঁ দেখুন' : 'Browse restaurants'}
          </button>
        )}
      </section>
    );
  }

  return <RestaurantMenu key={`${restaurant.id}/${outletSlug ?? ''}`} restaurant={restaurant} outletSlug={outletSlug} />;
};

function RestaurantMenu({ restaurant, outletSlug }: { restaurant: Restaurant; outletSlug?: string }) {
  const {
    openFoodModal,
    toggleFavoriteRestaurant,
    isRestaurantFavorited,
    formatBDT,
    showToast,
    navigateTo,
    selectedLocation,
    language,
    t,
  } = useKhabar();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [menuSearch, setMenuSearch] = useState('');

  const outlet = getRestaurantOutlet(restaurant.id);
  const isFav = isRestaurantFavorited(restaurant.id);
  const isBn = language === 'bn';
  const hasRestockCountdown = restaurant.menuItems.some(
    (m) => m.isAvailable === false && Boolean(m.restockAt)
  );
  const nowMs = useNowTick(hasRestockCountdown);

  const handleShare = async () => {
    const url = new URL(restaurantPath(restaurant.id, outletSlug), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      showToast(isBn ? 'লিংক কপি হয়েছে' : 'Link copied');
    } catch {
      showToast(isBn ? 'লিংক কপি করা যায়নি' : 'Could not copy link');
    }
  };

  const trimmedMenuSearch = menuSearch.trim();
  const filteredMenuItems = restaurant.menuItems
    .filter((item) => {
      const matchesSearch = !trimmedMenuSearch || scoreMenuItem(item, trimmedMenuSearch) >= 28;
      const matchesCat =
        activeCategory === 'All' || item.category.toLowerCase().includes(activeCategory.toLowerCase());
      return matchesSearch && matchesCat;
    })
    .sort((a, b) => {
      if (!trimmedMenuSearch) return 0;
      return scoreMenuItem(b, trimmedMenuSearch) - scoreMenuItem(a, trimmedMenuSearch);
    });

  const allCategories = ['All', ...restaurant.menuCategories];

  return (
    <div className="min-h-screen bg-surface-warm pb-28 md:pb-16">
      {/* 1. RESTAURANT HEADER */}
      <div className="bg-surface-50 border-b border-ink/10">
        <div className="max-w-7xl mx-auto">
          {/* Cover Photo */}
          <div className="relative h-36 sm:h-52 w-full bg-surface-100 overflow-hidden sm:rounded-b-2xl">
            <FoodImage
              src={restaurant.coverImage}
              alt={isBn ? restaurant.bengaliName : restaurant.name}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/65 via-charcoal-900/10 to-transparent" />

            <button
              type="button"
              onClick={() => outletSlug ? navigateTo('restaurant-detail', { restaurantId: restaurant.id }) : navigateTo('restaurants')}
              className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-surface-50/95 text-xs font-medium text-ink hover:bg-white border border-ink/10 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
              <span>{t.backLabel}</span>
            </button>

            <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label={isBn ? 'শেয়ার করুন' : 'Share restaurant'}
                className="w-10 h-10 rounded-xl bg-surface-50/95 text-ink hover:bg-white border border-ink/10 flex items-center justify-center transition-colors"
              >
                <Share2 className="w-4 h-4 stroke-[1.5]" />
              </button>
              <button
                type="button"
                onClick={() => toggleFavoriteRestaurant(restaurant.id)}
                aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                aria-pressed={isFav}
                className="w-10 h-10 rounded-xl bg-surface-50/95 text-ink hover:text-brand-600 border border-ink/10 flex items-center justify-center transition-colors"
              >
                <Heart className={`w-4 h-4 stroke-[1.75] ${isFav ? 'fill-brand-600 text-brand-600' : ''}`} />
              </button>
            </div>

            {restaurant.offerText && (
              <div className="absolute bottom-3.5 left-4 sm:left-6">
                <span className="text-xs font-medium text-white bg-brand-600 px-3 py-1 rounded-lg">
                  {restaurant.offerText}
                </span>
              </div>
            )}
          </div>

          {/* Info & Delivery Bar */}
          <div className="px-4 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1
                  lang={isBn ? 'bn' : 'en'}
                  className={`font-heading-display font-semibold text-2xl sm:text-3xl text-ink ${isBn ? 'font-bengali-heading' : ''
                    }`}
                >
                  {isBn ? restaurant.bengaliName : restaurant.name}
                  {outletSlug && outlet && ` · ${isBn ? outlet.bengaliName : outlet.name}`}
                </h1>
                <span
                  lang={isBn ? 'en' : 'bn'}
                  className={`text-sm text-ink-muted ${isBn ? 'font-sans' : 'font-bengali'}`}
                >
                  {isBn ? restaurant.name : restaurant.bengaliName}
                </span>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-md border ${restaurant.isOpen
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                >
                  {restaurant.isOpen ? t.openNow : t.closedNow}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-ink-light max-w-2xl leading-relaxed">
                {restaurant.aboutText}
              </p>

              <div className="flex items-center gap-3 text-xs text-ink-muted pt-1 flex-wrap tabular-nums">
                <span className="inline-flex items-center gap-1 font-medium text-ink">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 stroke-[1.5]" />
                  <span>{restaurant.rating}</span>
                  <span className="text-ink-muted font-normal">
                    ({restaurant.reviewsCount.toLocaleString()} {isBn ? 'রিভিউ' : 'reviews'})
                  </span>
                </span>
                <span>·</span>
                <span>{restaurant.cuisine.join(', ')}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>{restaurant.address}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 bg-surface-warm p-3 rounded-xl border border-ink/10 shrink-0 tabular-nums">
              <div className="px-2.5 border-r border-ink/10">
                <span className="text-xs text-ink-muted block">{isBn ? 'সময়' : 'Est. time'}</span>
                <span className="font-medium text-xs sm:text-sm text-ink inline-flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
                  {restaurant.deliveryTime}
                </span>
              </div>

              <div className="px-2.5 border-r border-ink/10">
                <span className="text-xs text-ink-muted block">{t.deliveryFee}</span>
                {(() => {
                  const pricing = resolveDeliveryPricing({
                    restaurant,
                    subtotal: 0,
                    locationDeliveryFee: selectedLocation.deliveryFee,
                  });
                  return (
                    <>
                      <span className={`font-medium text-xs sm:text-sm inline-flex items-center gap-1 mt-0.5 ${pricing.isFreeDelivery ? 'text-emerald-800' : 'text-ink'}`}>
                        <Bike className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
                        {pricing.isFreeDelivery ? t.freeDelivery : formatBDT(pricing.deliveryFee)}
                      </span>
                      <span className="block text-[11px] text-ink-muted mt-0.5">
                        {pricing.isFreeDelivery
                          ? restaurant.minimumOrder > 0
                            ? isBn
                              ? `ন্যূনতম ${formatBDT(restaurant.minimumOrder)}`
                              : `Min. ${formatBDT(restaurant.minimumOrder)}`
                            : isBn
                              ? 'সব অর্ডারে ফ্রি'
                              : 'Free on all orders'
                          : isBn
                            ? `${formatBDT(FREE_DELIVERY_THRESHOLD)}+ এ ফ্রি`
                            : `Free on ${formatBDT(FREE_DELIVERY_THRESHOLD)}+`}
                      </span>
                    </>
                  );
                })()}
              </div>

              <button
                type="button"
                onClick={() => navigateTo('reservations', { restaurantId: restaurant.id })}
                className="px-3.5 min-h-[38px] rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>{isBn ? 'টেবিল বুকিং' : 'Book table'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {outlet && (
        <nav aria-label={isBn ? 'রেস্তোরাঁর শাখা' : 'Restaurant outlets'} className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          {outletSlug ? (
            <p className="text-sm text-ink-muted">{restaurant.openingHours}</p>
          ) : (
            <a
              href={restaurantPath(restaurant.id, outlet.slug)}
              className="inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-surface-50 px-3 py-2 text-sm font-medium"
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                navigateTo('restaurant-detail', { restaurantId: restaurant.id, outletSlug: outlet.slug });
              }}
            >
              <MapPin className="h-4 w-4" />
              {isBn ? `${outlet.bengaliName} শাখা` : `${outlet.name} outlet`}
            </a>
          )}
        </nav>
      )}

      {/* 2. STICKY CATEGORY NAV & MENU SEARCH (Offset cleanly below 97px two-row Header) */}
      <div className="sticky top-[97px] z-30 bg-surface-50/95 backdrop-blur-sm border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
            {allCategories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 min-h-[36px] rounded-lg text-xs font-medium shrink-0 transition-colors border ${activeCategory === cat
                  ? 'bg-brand-600 border-brand-600 text-white'
                  : 'bg-surface-warm border-ink/10 text-ink-light hover:text-ink'
                  }`}
              >
                {cat === 'All' && isBn ? 'সব পদ' : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-2.5 stroke-[1.5]" />
            <input
              type="search"
              aria-label={isBn ? 'মেনুতে খুঁজুন' : 'Search menu'}
              placeholder={isBn ? 'মেনুতে খুঁজুন' : 'Search menu'}
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              className="w-full pl-8 pr-3 h-9 bg-surface-warm focus:bg-surface-50 text-xs sm:text-sm text-ink placeholder:text-ink-muted rounded-lg border border-ink/10 focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. MENU ITEMS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-baseline justify-between mb-5">
          <div>
            <h2
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display font-semibold text-lg sm:text-xl text-ink ${isBn ? 'font-bengali-heading' : ''
                }`}
            >
              {activeCategory === 'All' ? (isBn ? 'সম্পূর্ণ মেনু' : 'Menu') : activeCategory}
            </h2>
            <span className="text-xs text-ink-muted tabular-nums">
              {filteredMenuItems.length} {isBn ? 'টি পদ' : 'dishes'}
            </span>
          </div>
        </div>

        {filteredMenuItems.length === 0 ? (
          <div className="py-12 text-center bg-surface-50 rounded-2xl border border-ink/10 text-ink-muted text-sm">
            {isBn ? 'এই ক্যাটাগরিতে কোনো পদ পাওয়া যায়নি।' : 'No dishes match your search in this category.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMenuItems.map((item: MenuItem) => {
              const isSoldOut = item.isAvailable === false;
              const restockState = getRestockDisplayState(item, nowMs, language);
              return (
                <div
                  key={item.id}
                  className={`khabar-card rounded-2xl p-4 flex justify-between gap-3.5 ${isSoldOut ? 'opacity-80' : ''
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => openFoodModal(item, restaurant)}
                    className="flex-1 min-w-0 flex flex-col justify-between text-left"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        {item.isPopular && (
                          <span className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                            {isBn ? 'জনপ্রিয়' : 'Popular'}
                          </span>
                        )}
                        {item.isSpicy && (
                          <span className="text-[11px] font-medium text-rose-800 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded inline-flex items-center gap-1">
                            <Flame className="w-3 h-3 stroke-[1.75]" />
                            <span>{isBn ? 'ঝাল' : 'Spicy'}</span>
                          </span>
                        )}
                        {isSoldOut && (
                          <span className="text-[11px] font-medium text-rose-800 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                            {isBn ? 'শেষ' : 'Sold out'}
                          </span>
                        )}
                      </div>

                      <h3
                        lang={isBn ? 'bn' : 'en'}
                        className={`font-semibold text-sm sm:text-base text-ink leading-snug ${isBn ? 'font-bengali' : 'font-sans'
                          }`}
                      >
                        {isBn ? item.bengaliName : item.name}
                      </h3>
                      <p
                        lang={isBn ? 'en' : 'bn'}
                        className={`text-xs text-ink-muted mt-0.5 truncate ${isBn ? 'font-sans' : 'font-bengali'
                          }`}
                      >
                        {isBn ? item.name : item.bengaliName}
                      </p>

                      <p className="text-xs text-ink-light mt-1.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      {isSoldOut && (
                        <p className="text-[11px] font-medium text-rose-700 mt-1.5">
                          {restockState.label}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 flex items-baseline gap-2 tabular-nums">
                      <span className="font-semibold text-sm sm:text-base text-ink">
                        {formatBDT(item.price)}
                      </span>
                      {item.originalPrice != null && item.originalPrice > item.price && (
                        <span className="text-xs text-ink-muted line-through">
                          {formatBDT(item.originalPrice)}
                        </span>
                      )}
                      {item.sizes && item.sizes.length > 0 && (
                        <span className="text-[11px] text-ink-muted">
                          · {isBn ? 'সাইজ অপশন' : 'Sizes available'}
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-surface-100 shrink-0 self-center">
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    {!isSoldOut && (
                      <button
                        type="button"
                        onClick={() => openFoodModal(item, restaurant)}
                        aria-label={`Customize and add ${item.name}`}
                        className="absolute bottom-1.5 right-1.5 px-2.5 min-h-[34px] rounded-lg bg-surface-50 hover:bg-brand-600 text-ink hover:text-white border border-ink/15 font-medium text-xs shadow-card inline-flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2]" />
                        <span>{t.addToBag}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4. REVIEWS */}
        <div className="mt-12 pt-8 border-t border-ink/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2
                lang={isBn ? 'bn' : 'en'}
                className={`font-heading-display font-semibold text-lg sm:text-xl text-ink ${isBn ? 'font-bengali-heading' : ''
                  }`}
              >
                {isBn ? 'গ্রাহক মতামত ও রেটিং' : 'Customer reviews'}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                {restaurant.rating} / 5.0 · {restaurant.reviewsCount.toLocaleString()}{' '}
                {isBn ? 'টি রেটিং' : 'total ratings'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurant.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-surface-50 p-4 sm:p-5 rounded-2xl border border-ink/10 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-charcoal-900 text-white font-medium text-xs flex items-center justify-center">
                      {rev.userName.charAt(0)}
                    </div>
                    <div>
                      <span className="font-medium text-sm text-ink block">{rev.userName}</span>
                      <span className="text-xs text-ink-muted">{rev.date}</span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-ink bg-surface-100 px-2 py-0.5 rounded-md tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{rev.rating}.0</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-ink-light leading-relaxed">{rev.comment}</p>

                {rev.reply && (
                  <div className="p-3 rounded-xl bg-surface-warm border border-ink/10 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-ink inline-flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-brand-600 stroke-[1.5]" />
                        {restaurant.name}
                      </span>
                      {rev.repliedAt && <span className="text-ink-muted">{rev.repliedAt}</span>}
                    </div>
                    <p className="text-ink-light">{rev.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
