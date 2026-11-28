import React, { useState } from 'react';
import {
  Search,
  ArrowRight,
  ChevronRight,
  Plus,
  MapPin,
  Tag,
  Clock,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import {
  FOOD_CATEGORIES,
  BEST_DEALS,
  FoodCategory,
  MenuItem,
  DealItem,
} from '../../data/khabarData';
import { RestaurantCard } from '../common/RestaurantCard';
import { CategoryIcon } from '../common/CategoryIcon';
import { FoodImage } from '../common/FoodImage';

export const HomeView: React.FC = () => {
  const {
    selectedLocation,
    setIsLocationModalOpen,
    searchQuery,
    setSearchQuery,
    navigateTo,
    openRestaurantDetail,
    formatBDT,
    openFoodModal,
    t,
    language,
    restaurants,
  } = useKhabar();

  const [budgetTab, setBudgetTab] = useState<150 | 250 | 350>(250);
  const isBn = language === 'bn';

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo('restaurants');
  };

  const handleCategoryClick = (category: FoodCategory) => {
    navigateTo('restaurants', { categoryId: category.id });
  };

  const popularRestaurants = restaurants.filter((r) => r.isPopular).slice(0, 8);
  const featuredKitchen = restaurants.find((r) => r.id === 'kacchi-bhai') || restaurants[0];
  const popularFoodItems: MenuItem[] = restaurants
    .flatMap((r) => r.menuItems)
    .filter((m) => m.isPopular)
    .slice(0, 8);

  const budgetItems = restaurants
    .flatMap((r) => r.menuItems)
    .filter((m) => m.price <= budgetTab)
    .slice(0, 6);

  const quickTags = isBn
    ? [
        { label: 'কাচ্চি বিরিয়ানি', query: 'Kacchi' },
        { label: 'বার্গার', query: 'Burger' },
        { label: 'বিফ তেহারী', query: 'Tehari' },
        { label: 'পিজ্জা', query: 'Pizza' },
        { label: 'কালা ভুনা', query: 'Kala Bhuna' },
      ]
    : [
        { label: 'Kacchi Biryani', query: 'Kacchi' },
        { label: 'Burgers', query: 'Burger' },
        { label: 'Beef Tehari', query: 'Tehari' },
        { label: 'Pizza', query: 'Pizza' },
        { label: 'Kala Bhuna', query: 'Kala Bhuna' },
      ];

  return (
    <div className="min-h-screen bg-surface-warm pb-28 md:pb-16">
      {/* 1. COMPACT EDITORIAL SEARCH HERO */}
      <section className="bg-surface-50 border-b border-ink/10 py-5 sm:py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left: Location, Headline & Search */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4 text-left">
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="inline-flex items-center gap-2 min-h-[38px] py-1.5 px-2 -ml-2 rounded-lg text-xs font-medium text-ink-light hover:text-brand-700 hover:bg-surface-100/80 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-brand-600 stroke-[1.75]" />
              <span>
                {isBn
                  ? `${selectedLocation.bengaliName} · আনুমানিক ${selectedLocation.deliveryTime}`
                  : `${selectedLocation.name}, ${selectedLocation.city} · ${selectedLocation.deliveryTime}`}
              </span>
            </button>

            <h1
              className={`font-display font-semibold text-2xl sm:text-4xl lg:text-[42px] text-ink tracking-tight ${
                isBn ? 'font-bengali-heading leading-[1.35]' : 'leading-[1.12]'
              }`}
            >
              {t.heroHeadingLine1}{' '}
              <span className="text-brand-700">{t.heroHeadingLine2}</span>
            </h1>

            <p className={`text-sm text-ink-light max-w-xl leading-relaxed hidden sm:block ${isBn ? 'font-bengali' : ''}`}>
              {t.heroSubtitle}
            </p>

            {/* Primary Search Input */}
            <form onSubmit={handleHeroSearch} className="max-w-xl pt-0.5">
              <div className="flex items-center gap-2 p-1.5 bg-surface-warm rounded-xl border border-ink/15 focus-within:border-brand-600 transition-colors">
                <div className="flex-1 flex items-center gap-2.5 pl-2.5">
                  <Search className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
                  <input
                    type="search"
                    aria-label={t.searchPlaceholder}
                    placeholder={t.searchShort}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent h-9 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 sm:px-5 h-10 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <span>{t.findFood}</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                </button>
              </div>
            </form>

            {/* Quick Dish Searches */}
            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              <span className="font-medium text-ink-muted mr-1">{t.popularRightNow}:</span>
              {quickTags.map((tag) => (
                <button
                  type="button"
                  key={tag.query}
                  onClick={() => {
                    setSearchQuery(tag.query);
                    navigateTo('restaurants');
                  }}
                  className="px-2.5 min-h-[32px] rounded-lg bg-surface-warm border border-ink/10 hover:border-brand-600 text-ink-light hover:text-brand-700 transition-colors font-medium"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Desktop Editorial Kitchen Spotlight (hidden on mobile so restaurant cards appear above fold) */}
          <div className="hidden lg:block lg:col-span-5">
            {featuredKitchen && (
              <button
                type="button"
                onClick={() => openRestaurantDetail(featuredKitchen.id)}
                className="w-full text-left group rounded-2xl overflow-hidden border border-ink/10 bg-surface-50 shadow-card hover:shadow-card-hover transition-shadow"
              >
                <div className="relative aspect-[16/10] w-full bg-surface-100 overflow-hidden">
                  <FoodImage
                    src={featuredKitchen.coverImage}
                    alt={featuredKitchen.name}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/75 via-charcoal-900/15 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                    <div>
                      <span className="text-xs text-white/80 block">
                        {isBn ? 'ঢাকার জনপ্রিয় রান্নাঘর' : 'Featured Dhaka kitchen'}
                      </span>
                      <span className={`font-display font-semibold text-lg block mt-0.5 ${isBn ? 'font-bengali-heading' : ''}`}>
                        {isBn ? featuredKitchen.bengaliName : featuredKitchen.name}
                      </span>
                      <span className="text-xs text-white/85 block mt-0.5">
                        {featuredKitchen.cuisine.slice(0, 3).join(' · ')}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-surface-50 text-ink text-xs font-medium tabular-nums shrink-0">
                      {featuredKitchen.deliveryTime}
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. CATEGORY STRIP (Compact so restaurants sit right below on 390px mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className={`font-display font-semibold text-base sm:text-xl text-ink ${isBn ? 'font-bengali-heading' : ''}`}>
            {t.exploreCategories}
          </h2>
          <button
            type="button"
            onClick={() => navigateTo('restaurants')}
            className="text-xs sm:text-sm font-medium text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 min-h-[36px]"
          >
            <span>{t.viewAll}</span>
            <ChevronRight className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
          {FOOD_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => handleCategoryClick(cat)}
              className="shrink-0 inline-flex items-center gap-2 px-3 min-h-[40px] rounded-xl bg-surface-50 border border-ink/10 hover:border-brand-600 text-ink hover:text-brand-700 transition-colors text-xs sm:text-sm font-medium"
            >
              <CategoryIcon id={cat.id} className="w-4 h-4 text-ink-muted stroke-[1.5]" />
              <span className={isBn ? 'font-bengali' : ''}>
                {isBn ? cat.bengaliName : cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. POPULAR NEAR YOU (Brought onto the first mobile screen) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <h2 className={`font-display font-semibold text-lg sm:text-2xl text-ink ${isBn ? 'font-bengali-heading' : ''}`}>
              {t.popularNearYou}
            </h2>
            <p className={`text-xs sm:text-sm text-ink-muted mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {t.popularNearYouSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('restaurants')}
            className="text-xs sm:text-sm font-medium text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            <span>{t.seeAllRestaurants}</span>
            <ChevronRight className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {popularRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>

      {/* 4. POPULAR DISHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <h2 className={`font-display font-semibold text-lg sm:text-2xl text-ink ${isBn ? 'font-bengali-heading' : ''}`}>
              {t.popularFoodTitle}
            </h2>
            <p className={`text-xs sm:text-sm text-ink-muted mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {t.popularFoodSub}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularFoodItems.map((food) => {
            const parentRest = restaurants.find((r) => r.id === food.restaurantId) || restaurants[0];
            return (
              <div
                key={food.id}
                className="khabar-card rounded-2xl p-3.5 flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => openFoodModal(food, parentRest)}
                  className="text-left w-full"
                >
                  <div className="relative h-36 w-full rounded-xl overflow-hidden bg-surface-100 mb-3">
                    <FoodImage
                      src={food.image}
                      alt={isBn ? food.bengaliName : food.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs text-ink-muted block truncate">
                    {isBn ? parentRest.bengaliName : food.restaurantName}
                  </span>
                  <h3 className={`font-display font-semibold text-sm text-ink mt-0.5 line-clamp-1 ${isBn ? 'font-bengali-heading' : ''}`}>
                    {isBn ? food.bengaliName : food.name}
                  </h3>
                  <p className="text-xs text-ink-muted mt-1 line-clamp-2 leading-relaxed">
                    {food.description}
                  </p>
                </button>

                <div className="pt-3 mt-3 border-t border-ink/10 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="font-display font-semibold text-sm text-ink">
                      {formatBDT(food.price)}
                    </span>
                    {food.originalPrice && (
                      <span className="text-xs text-ink-muted line-through">
                        {formatBDT(food.originalPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openFoodModal(food, parentRest)}
                    className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-lg bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white font-medium text-xs border border-brand-200 hover:border-brand-600 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
                    <span>{t.addToBag}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. CURRENT DEALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <h2 className={`font-display font-semibold text-lg sm:text-2xl text-ink ${isBn ? 'font-bengali-heading' : ''}`}>
              {t.bestDealsToday}
            </h2>
            <p className={`text-xs sm:text-sm text-ink-muted mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {t.bestDealsTodaySub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('offers')}
            className="text-xs sm:text-sm font-medium text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            <span>{isBn ? 'সব অফার' : 'All offers'}</span>
            <ChevronRight className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BEST_DEALS.map((deal: DealItem) => (
            <div
              key={deal.id}
              className="khabar-card rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-medium text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200/70">
                    {deal.badge}
                  </span>
                  <span className="text-xs text-ink-muted">{deal.validity}</span>
                </div>

                <div className="flex gap-3 items-center">
                  <FoodImage src={deal.image} alt={deal.title} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-display font-semibold text-sm text-ink leading-snug line-clamp-1">
                      {deal.title}
                    </h3>
                    <span className="text-xs text-ink-light block truncate mt-0.5">
                      {deal.restaurantName}
                    </span>
                    <span className="text-xs text-ink-muted tabular-nums block mt-0.5">
                      {t.minOrderLabel}: {formatBDT(deal.minOrder)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-ink/10 flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-medium text-ink bg-surface-100 px-2 py-1 rounded-md border border-ink/10">
                  {deal.code}
                </span>
                <button
                  type="button"
                  onClick={() => openRestaurantDetail(deal.restaurantId)}
                  className="px-3 min-h-[36px] rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-white font-medium text-xs transition-colors"
                >
                  {isBn ? 'দেখুন' : deal.ctaText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. BUDGET PICKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className={`font-display font-semibold text-lg sm:text-2xl text-ink flex items-center gap-2 ${isBn ? 'font-bengali-heading' : ''}`}>
              <Tag className="w-5 h-5 text-brand-600 stroke-[1.5]" />
              <span>{t.budgetFriendlyTitle}</span>
            </h2>
            <p className={`text-xs sm:text-sm text-ink-muted mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'নির্ধারিত বাজেটের মধ্যে জনপ্রিয় খাবার' : 'Everyday dishes filtered by dish price'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 bg-surface-100 p-1 rounded-xl border border-ink/10 self-start">
            {([150, 250, 350] as const).map((budget) => (
              <button
                type="button"
                key={budget}
                onClick={() => setBudgetTab(budget)}
                className={`px-3 min-h-[34px] rounded-lg text-xs font-medium tabular-nums transition-colors ${
                  budgetTab === budget
                    ? 'bg-surface-50 text-ink border border-ink/10 shadow-card'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {budget === 150 ? t.under150 : budget === 250 ? t.under250 : t.under350}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgetItems.map((item) => {
            const parentRest = restaurants.find((r) => r.id === item.restaurantId) || restaurants[0];
            return (
              <div
                key={item.id}
                className="khabar-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => openFoodModal(item, parentRest)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <FoodImage src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs text-ink-muted block truncate">
                      {isBn ? parentRest.bengaliName : item.restaurantName}
                    </span>
                    <h3 className={`font-display font-medium text-sm text-ink line-clamp-1 ${isBn ? 'font-bengali-heading' : ''}`}>
                      {isBn ? item.bengaliName : item.name}
                    </h3>
                    <span className="font-display font-semibold text-sm text-brand-700 tabular-nums block mt-0.5">
                      {formatBDT(item.price)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => openFoodModal(item, parentRest)}
                  className="px-3 min-h-[36px] rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-white font-medium text-xs shrink-0 transition-colors"
                >
                  {t.addToBag}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
