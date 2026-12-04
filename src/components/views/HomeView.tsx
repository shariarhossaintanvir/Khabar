import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowRight,
  ChevronRight,
  Plus,
  MapPin,
  Tag,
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
import { SearchSuggestionsDropdown } from '../common/SearchSuggestionsDropdown';
import { useCatalogSearch } from '../../hooks/useCatalogSearch';
import { getRestockDisplayState, useNowTick } from '../../utils/restockTiming';
import { rankTopRestaurants } from '../../utils/topRestaurants';

export const HomeView: React.FC = () => {
  const {
    selectedLocation,
    setIsLocationModalOpen,
    searchQuery,
    setSearchQuery,
    navigateTo,
    openRestaurantDetail,
    claimDeal,
    formatBDT,
    openFoodModal,
    t,
    language,
    restaurants,
    verifiedReviewAggregates,
  } = useKhabar();

  const [budgetTab, setBudgetTab] = useState<150 | 250 | 350>(250);
  const isBn = language === 'bn';

  const heroSearch = useCatalogSearch({
    query: searchQuery,
    restaurants,
    onSelectDish: ({ item, restaurant }) => openFoodModal(item, restaurant),
    onSelectOutlet: ({ outlet }) =>
      navigateTo('restaurant-detail', {
        restaurantId: outlet.restaurantId,
        outletSlug: outlet.slug,
      }),
    onSelectRestaurant: (rest) => openRestaurantDetail(rest.id),
    onSubmitFallback: () => navigateTo('restaurants'),
  });

  const handleCategoryClick = (category: FoodCategory) => {
    navigateTo('restaurants', { categoryId: category.id });
  };

  const popularRestaurants = restaurants.filter((r) => r.isPopular).slice(0, 8);
  const topRestaurants = useMemo(
    () => rankTopRestaurants(restaurants, verifiedReviewAggregates),
    [restaurants, verifiedReviewAggregates]
  );
  const featuredKitchen = restaurants.find((r) => r.id === 'kacchi-bhai') || restaurants[0];
  const popularFoodItems: MenuItem[] = restaurants
    .flatMap((r) => r.menuItems)
    .filter((m) => m.isPopular)
    .slice(0, 8);
  const hasSoldOutEstimate = popularFoodItems.some(
    (m) => m.isAvailable === false && Boolean(m.restockAt)
  );
  const nowMs = useNowTick(hasSoldOutEstimate);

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
    <div className="min-h-screen bg-surface-warm pb-24 md:pb-16">
      {/* 1. HERO SEARCH (Focused primary action, compact mobile spacing) */}
      <section className="bg-surface-50 py-4 sm:py-6 lg:py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Location context (desktop/tablet; mobile already shows header strip), Headline & Hero Search CTA */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-4 text-left">
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 h-8 px-2 -ml-2 rounded-lg caption-4 text-ink-light hover:text-brand-700 hover:bg-surface-100 transition-colors duration-300 ease-craft"
            >
              <MapPin className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
              <span>
                {isBn
                  ? `${selectedLocation.bengaliName} · আনুমানিক ${selectedLocation.deliveryTime}`
                  : `${selectedLocation.name}, ${selectedLocation.city} · ${selectedLocation.deliveryTime}`}
              </span>
            </button>

            <h1
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display heading-3 font-bold max-w-[680px] text-ink tracking-tight ${isBn ? 'font-bengali-heading' : ''
                }`}
            >
              {t.heroHeadingLine1}
              <br />
              <span className="text-brand-700">{t.heroHeadingLine2}</span>
            </h1>

            <p className={`body-3 text-ink-light max-w-[680px] hidden sm:block ${isBn ? 'font-bengali' : ''}`}>
              {t.heroSubtitle}
            </p>

            {/* Primary Action: Hero Search */}
            <div ref={heroSearch.containerRef} className="relative max-w-xl">
              <form onSubmit={heroSearch.handleSubmit}>
                <div className="flex items-center gap-2 p-2 bg-surface-warm rounded-xl border border-ink/20 focus-within:border-brand-600 shadow-card transition-colors duration-300 ease-craft">
                  <div className="flex-1 flex items-center gap-2 pl-2 min-w-0">
                    <Search className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
                    <input
                      type="search"
                      role="combobox"
                      aria-expanded={heroSearch.isOpen && !!searchQuery.trim()}
                      aria-controls="hero-search-suggestions"
                      aria-autocomplete="list"
                      aria-label={t.searchPlaceholder}
                      placeholder={t.searchShort}
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        heroSearch.setIsOpen(true);
                      }}
                      onFocus={() => heroSearch.setIsOpen(true)}
                      onKeyDown={heroSearch.handleKeyDown}
                      className="w-full bg-transparent h-10 body-6 sm:body-3 text-ink placeholder:text-ink-muted focus:outline-none min-w-0"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 min-h-[44px] rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.98] active:translate-y-px text-white button-sm transition-colors duration-300 ease-craft inline-flex items-center gap-2 shrink-0"
                  >
                    <span>{t.findFood}</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
              </form>

              <SearchSuggestionsDropdown
                id="hero-search-suggestions"
                isOpen={heroSearch.isOpen}
                query={searchQuery}
                results={heroSearch.results}
                activeIndex={heroSearch.activeIndex}
                onHoverIndex={heroSearch.setActiveIndex}
                onSelectDish={heroSearch.handleSelectDish}
                onSelectOutlet={heroSearch.handleSelectOutlet}
                onSelectRestaurant={heroSearch.handleSelectRestaurant}
                onViewAll={() => {
                  heroSearch.setIsOpen(false);
                  navigateTo('restaurants');
                }}
              />
            </div>

            {/* Calm inline quick dish suggestions (kept subordinate to Hero Search CTA) */}
            <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar whitespace-nowrap caption-4">
              <span className="text-ink-muted shrink-0 mr-1">{t.popularRightNow}:</span>
              {quickTags.map((tag) => (
                <button
                  type="button"
                  key={tag.query}
                  onClick={() => {
                    setSearchQuery(tag.query);
                    navigateTo('restaurants');
                  }}
                  className="px-2 h-8 rounded-md text-ink-light hover:text-brand-700 hover:bg-surface-100 active:scale-[0.98] underline-offset-4 hover:underline transition-colors duration-300 ease-craft shrink-0"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Desktop Kitchen Spotlight (flat caption bar, zero image gradient overlay) */}
          <div className="hidden lg:block lg:col-span-5">
            {featuredKitchen && (
              <button
                type="button"
                onClick={() => openRestaurantDetail(featuredKitchen.id)}
                className="w-full text-left group rounded-2xl overflow-hidden border border-ink/10 bg-surface-50 shadow-card hover:shadow-card-hover transition-shadow duration-300 ease-craft"
              >
                <div className="aspect-[16/9] w-full bg-surface-100 overflow-hidden">
                  <FoodImage
                    src={featuredKitchen.coverImage}
                    alt={isBn ? featuredKitchen.bengaliName : featuredKitchen.name}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 bg-surface-50 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="caption-4 text-brand-700 block">
                      {isBn ? 'ঢাকার জনপ্রিয় রান্নাঘর' : 'Featured Dhaka kitchen'}
                    </span>
                    <span
                      lang={isBn ? 'bn' : 'en'}
                      className={`title-3 font-semibold text-ink block truncate mt-0.5 ${isBn ? 'font-bengali' : 'font-sans'
                        }`}
                    >
                      {isBn ? featuredKitchen.bengaliName : featuredKitchen.name}
                    </span>
                    <span className="caption-5 text-ink-muted block truncate mt-0.5">
                      {featuredKitchen.cuisine.slice(0, 3).join(' · ')}
                    </span>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-surface-100 text-right tabular-nums shrink-0">
                    <span className="caption-3 text-ink block">{featuredKitchen.deliveryTime}</span>
                    <span className="caption-5 text-emerald-800 block mt-0.5">
                      {featuredKitchen.deliveryFee === 0 || featuredKitchen.freeDelivery
                        ? t.freeDelivery
                        : formatBDT(featuredKitchen.deliveryFee)}
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. CATEGORY STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:pt-6 pb-1 sm:pb-2">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <h2
            lang={isBn ? 'bn' : 'en'}
            className={`font-heading-display title-3 sm:heading-5 text-ink ${isBn ? 'font-bengali-heading' : ''}`}
          >
            {t.exploreCategories}
          </h2>
          <button
            type="button"
            onClick={() => navigateTo('restaurants')}
            className="caption-4 sm:body-5 text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 h-8 transition-colors duration-300 ease-craft"
          >
            <span>{t.viewAll}</span>
            <ChevronRight className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {FOOD_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => handleCategoryClick(cat)}
              className="shrink-0 inline-flex items-center gap-2 px-3 h-9 sm:h-10 rounded-lg bg-surface-50 border border-ink/10 hover:border-brand-600 active:scale-[0.98] text-ink hover:text-brand-700 transition-colors duration-300 ease-craft body-5"
            >
              <CategoryIcon id={cat.id} className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
              <span className={isBn ? 'font-bengali' : ''}>
                {isBn ? cat.bengaliName : cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. POPULAR NEAR YOU (Visible cleanly above the fold on 390px mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-4 sm:py-6 lg:py-8">
        <div className="flex items-end justify-between gap-3 mb-3 sm:mb-4">
          <div>
            <h2
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display heading-4 text-ink ${isBn ? 'font-bengali-heading' : ''}`}
            >
              {t.popularNearYou}
            </h2>
            <p className={`caption-4 sm:body-6 text-ink-muted mt-0.5 hidden sm:block ${isBn ? 'font-bengali' : ''}`}>
              {t.popularNearYouSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('restaurants')}
            className="caption-4 sm:body-5 text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 shrink-0 h-8 transition-colors duration-300 ease-craft"
          >
            <span>{t.seeAllRestaurants}</span>
            <ChevronRight className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {popularRestaurants.map((restaurant, idx) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} priority={idx < 4} />
          ))}
        </div>
      </section>

      {/* TOP RESTAURANTS (Shown only when verified review aggregates qualify) */}
      {topRestaurants.length > 0 && (
        <section
          data-testid="top-restaurants-section"
          className="max-w-7xl mx-auto px-4 sm:px-6 pt-2 pb-4 sm:py-6 lg:py-8"
        >
          <div className="flex items-end justify-between gap-3 mb-3 sm:mb-4">
            <div>
              <h2
                lang={isBn ? 'bn' : 'en'}
                className={`font-heading-display heading-4 text-ink ${isBn ? 'font-bengali-heading' : ''}`}
              >
                {isBn ? 'সেরা রেস্তোরাঁ' : 'Top Restaurants'}
              </h2>
              <p className={`caption-4 sm:body-6 text-ink-muted mt-0.5 hidden sm:block ${isBn ? 'font-bengali' : ''}`}>
                {isBn
                  ? 'যাচাইকৃত গ্রাহক রিভিউ অনুযায়ী শীর্ষ তালিকা'
                  : 'Ranked by verified customer reviews'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('restaurants')}
              className="caption-4 sm:body-5 text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 shrink-0 h-8 transition-colors duration-300 ease-craft"
            >
              <span>{t.seeAllRestaurants}</span>
              <ChevronRight className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {topRestaurants.map((entry) => (
              <RestaurantCard key={entry.restaurant.id} restaurant={entry.restaurant} />
            ))}
          </div>
        </section>
      )}

      {/* 4. POPULAR DISHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-end justify-between gap-3 mb-4">
          <div>
            <h2
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display heading-4 text-ink ${isBn ? 'font-bengali-heading' : ''}`}
            >
              {t.popularFoodTitle}
            </h2>
            <p className={`body-6 text-ink-muted mt-1 ${isBn ? 'font-bengali' : ''}`}>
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
                className="khabar-card rounded-2xl p-3 flex flex-col justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => openFoodModal(food, parentRest)}
                  className="text-left w-full"
                >
                  <div className="relative h-36 w-full rounded-lg overflow-hidden bg-surface-100 mb-3">
                    <FoodImage
                      src={food.image}
                      alt={isBn ? food.bengaliName : food.name}
                      className="w-full h-full object-cover"
                    />
                    {food.isAvailable === false && (
                      <div className="absolute inset-0 bg-charcoal-900/50 backdrop-blur-xs flex items-center justify-center">
                        <span className="caption-4 font-medium text-white bg-rose-600/90 px-2 py-0.5 rounded">
                          {isBn ? 'শেষ' : 'Sold out'}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="caption-4 text-ink-muted block truncate">
                    {isBn ? parentRest.bengaliName : food.restaurantName}
                  </span>
                  <h3
                    lang={isBn ? 'bn' : 'en'}
                    className={`title-4 font-semibold text-ink mt-0.5 line-clamp-1 ${isBn ? 'font-bengali' : 'font-sans'
                      }`}
                  >
                    {isBn ? food.bengaliName : food.name}
                  </h3>
                  <p className="caption-5 text-ink-muted mt-1 line-clamp-2">
                    {food.description}
                  </p>
                  {food.isAvailable === false && (
                    <p className="text-[11px] font-medium text-rose-700 mt-1">
                      {getRestockDisplayState(food, nowMs, language).label}
                    </p>
                  )}
                </button>

                <div className="px-3 py-2 rounded-lg bg-surface-100 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="title-4 font-semibold text-ink">
                      {formatBDT(food.price)}
                    </span>
                    {food.originalPrice != null && food.originalPrice > food.price && (
                      <span className="caption-5 text-ink-muted line-through">
                        {formatBDT(food.originalPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={food.isAvailable === false}
                    onClick={() => openFoodModal(food, parentRest)}
                    className={`inline-flex items-center gap-1 px-3 h-9 rounded-lg caption-3 border transition-colors duration-300 ease-craft ${food.isAvailable === false
                        ? 'bg-surface-100 text-ink-muted border-ink/10 cursor-not-allowed opacity-60'
                        : 'bg-surface-50 hover:bg-brand-600 text-brand-700 hover:text-white active:scale-[0.98] border-brand-200 hover:border-brand-600'
                      }`}
                  >
                    {food.isAvailable === false ? (
                      <span>{isBn ? 'শেষ' : 'Sold out'}</span>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 stroke-[1.5]" />
                        <span>{t.addToBag}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. CURRENT DEALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-end justify-between gap-3 mb-4">
          <div>
            <h2
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display heading-4 text-ink ${isBn ? 'font-bengali-heading' : ''}`}
            >
              {t.bestDealsToday}
            </h2>
            <p className={`body-6 text-ink-muted mt-1 ${isBn ? 'font-bengali' : ''}`}>
              {t.bestDealsTodaySub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('offers')}
            className="body-5 text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 shrink-0 h-8 transition-colors duration-300 ease-craft"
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
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="caption-3 text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200/70">
                    {deal.badge}
                  </span>
                  <span className="caption-5 text-ink-muted">{deal.validity}</span>
                </div>

                <div className="flex gap-3 items-center">
                  <FoodImage src={deal.image} alt={deal.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <h3
                      lang={isBn ? 'bn' : 'en'}
                      className={`title-4 font-semibold text-ink line-clamp-1 ${isBn ? 'font-bengali' : 'font-sans'
                        }`}
                    >
                      {deal.title}
                    </h3>
                    <span className="caption-4 text-ink-light block truncate mt-0.5">
                      {deal.restaurantName}
                    </span>
                    <span className="caption-5 text-ink-muted tabular-nums block mt-0.5">
                      {t.minOrderLabel}: {formatBDT(deal.minOrder)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-3 py-2 rounded-lg bg-surface-100 flex items-center justify-between gap-2">
                <span className="caption-4 font-mono text-ink">
                  {deal.code}
                </span>
                <button
                  type="button"
                  onClick={() => claimDeal(deal)}
                  className="px-3 h-9 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 active:scale-[0.98] text-white caption-3 transition-colors duration-300 ease-craft"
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display heading-4 text-ink flex items-center gap-2 ${isBn ? 'font-bengali-heading' : ''
                }`}
            >
              <Tag className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
              <span>{t.budgetFriendlyTitle}</span>
            </h2>
            <p className={`body-6 text-ink-muted mt-1 ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'নির্ধারিত বাজেটের মধ্যে জনপ্রিয় খাবার' : 'Everyday dishes filtered by dish price'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 bg-surface-100 p-1 rounded-xl border border-ink/10 self-start">
            {([150, 250, 350] as const).map((budget) => (
              <button
                type="button"
                key={budget}
                onClick={() => setBudgetTab(budget)}
                className={`px-3 h-9 rounded-lg caption-4 tabular-nums transition-colors duration-300 ease-craft ${budgetTab === budget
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
                className="khabar-card rounded-2xl p-3 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => openFoodModal(item, parentRest)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <FoodImage src={item.image} alt={isBn ? item.bengaliName : item.name} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <span className="caption-5 text-ink-muted block truncate">
                      {isBn ? parentRest.bengaliName : item.restaurantName}
                    </span>
                    <h3
                      lang={isBn ? 'bn' : 'en'}
                      className={`title-4 text-ink line-clamp-1 ${isBn ? 'font-bengali' : 'font-sans'}`}
                    >
                      {isBn ? item.bengaliName : item.name}
                    </h3>
                    <span className="title-4 font-semibold text-brand-700 tabular-nums block mt-0.5">
                      {formatBDT(item.price)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  disabled={item.isAvailable === false}
                  onClick={() => openFoodModal(item, parentRest)}
                  className={`px-3 h-9 rounded-lg caption-3 shrink-0 transition-colors duration-300 ease-craft ${item.isAvailable === false
                      ? 'bg-surface-100 text-ink-muted border border-ink/10 cursor-not-allowed opacity-60'
                      : 'bg-charcoal-900 hover:bg-charcoal-800 active:scale-[0.98] text-white'
                    }`}
                >
                  {item.isAvailable === false ? (isBn ? 'শেষ' : 'Sold out') : t.addToBag}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
