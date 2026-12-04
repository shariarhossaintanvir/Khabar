import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Check,
  ArrowUpDown,
  Clock,
  Star,
  Bike,
  Tag,
  MapPin,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { Restaurant } from '../../data/khabarData';
import { EmptyState } from '../common/EmptyState';
import { RestaurantCard } from '../common/RestaurantCard';
import { FoodImage } from '../common/FoodImage';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import {
  normalizeSearchText,
  scoreMenuItem,
  scoreRestaurant,
} from '../../utils/searchCatalog';
import { getRestaurantOutlet } from '../../data/restaurantRoutes';

export const RestaurantsView: React.FC = () => {
  const {
    selectedLocation,
    setIsLocationModalOpen,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    cuisineFilters,
    toggleCuisineFilter,
    minRatingFilter,
    setMinRatingFilter,
    freeDeliveryOnly,
    setFreeDeliveryOnly,
    restaurants,
    openFoodModal,
    navigateTo,
    formatBDT,
    language,
    t,
  } = useKhabar();

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [fastDeliveryFilter, setFastDeliveryFilter] = useState(false);
  const [offersOnlyFilter, setOffersOnlyFilter] = useState(false);
  const [under200Filter, setUnder200Filter] = useState(false);
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const filterDialogRef = useDialogA11y(isMobileFilterOpen, () => setIsMobileFilterOpen(false));
  const isBn = language === 'bn';

  const allCuisines = [
    'Bangladeshi',
    'Biryani',
    'Kacchi',
    'Burgers',
    'Fast Food',
    'Pizza',
    'Italian',
    'Kabab',
    'BBQ',
    'Desserts',
  ];

  const normalizedQuery = useMemo(() => normalizeSearchText(searchQuery), [searchQuery]);

  const filteredRestaurants = useMemo(() => {
    const withScores = restaurants
      .map((rest) => ({
        rest,
        searchScore: normalizedQuery ? scoreRestaurant(rest, normalizedQuery).restaurantScore : 0,
      }))
      .filter(({ rest, searchScore }) => {
        if (normalizedQuery && searchScore <= 0) return false;

        if (selectedCategory !== 'all') {
          const catMap: Record<string, string[]> = {
            biryani: ['Biryani', 'Kacchi', 'Bangladeshi'],
            burger: ['Burgers', 'Fast Food'],
            pizza: ['Pizza', 'Italian'],
            kacchi: ['Kacchi', 'Biryani'],
            chicken: ['Chicken', 'Wings', 'Fast Food'],
            bangladeshi: ['Bangladeshi', 'Tehari', 'Mezbeni', 'Biryani'],
            chinese: ['Chinese', 'Asian'],
            bbq: ['BBQ', 'Kabab'],
            dessert: ['Desserts', 'Bakery', 'Sweets'],
            drinks: ['Drinks', 'Borhani'],
          };
          const targets = catMap[selectedCategory] || [];
          const hasMatch = rest.cuisine.some((c) => targets.includes(c));
          if (!hasMatch) return false;
        }

        if (cuisineFilters.length > 0) {
          const matchesSelectedCuisine = rest.cuisine.some((c) => cuisineFilters.includes(c));
          if (!matchesSelectedCuisine) return false;
        }

        if (minRatingFilter > 0 && rest.rating < minRatingFilter) return false;
        if (freeDeliveryOnly && rest.deliveryFee > 0 && !rest.freeDelivery) return false;
        if (fastDeliveryFilter && parseInt(rest.deliveryTime, 10) > 30) return false;
        if (offersOnlyFilter && !rest.offerText) return false;
        if (under200Filter && rest.minimumOrder > 200) return false;
        if (openNowOnly && !rest.isOpen) return false;

        return true;
      });

    withScores.sort((a, b) => {
      if (sortBy === 'rating') return b.rest.rating - a.rest.rating;
      if (sortBy === 'fastest') return parseInt(a.rest.deliveryTime, 10) - parseInt(b.rest.deliveryTime, 10);
      if (sortBy === 'price-asc') return a.rest.minimumOrder - b.rest.minimumOrder;
      if (sortBy === 'price-desc') return b.rest.minimumOrder - a.rest.minimumOrder;
      if (normalizedQuery) return b.searchScore - a.searchScore;
      return 0;
    });

    return withScores.map(({ rest }) => rest);
  }, [
    normalizedQuery,
    selectedCategory,
    cuisineFilters,
    minRatingFilter,
    freeDeliveryOnly,
    fastDeliveryFilter,
    offersOnlyFilter,
    under200Filter,
    openNowOnly,
    sortBy,
    restaurants,
  ]);

  const matchingOutlets = useMemo(() => {
    if (!normalizedQuery) return [];
    return filteredRestaurants
      .map((rest) => {
        const { outlet, outletScore } = scoreRestaurant(rest, normalizedQuery);
        return outlet && outletScore > 0 ? { restaurant: rest, outlet, score: outletScore } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.score - a.score);
  }, [filteredRestaurants, normalizedQuery]);

  const matchingDishes = useMemo(() => {
    if (!normalizedQuery) return [];
    const list: Array<{ item: Restaurant['menuItems'][number]; restaurant: Restaurant; score: number }> = [];
    for (const rest of filteredRestaurants) {
      const outlet = getRestaurantOutlet(rest.id);
      for (const item of rest.menuItems) {
        const score = scoreMenuItem(item, normalizedQuery, rest, outlet);
        if (score > 0) {
          list.push({ item, restaurant: rest, score });
        }
      }
    }
    return list.sort((a, b) => b.score - a.score);
  }, [filteredRestaurants, normalizedQuery]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setMinRatingFilter(0);
    setFreeDeliveryOnly(false);
    setFastDeliveryFilter(false);
    setOffersOnlyFilter(false);
    setUnder200Filter(false);
    setOpenNowOnly(false);
    cuisineFilters.forEach((c) => toggleCuisineFilter(c));
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'all' ||
    minRatingFilter > 0 ||
    freeDeliveryOnly ||
    fastDeliveryFilter ||
    offersOnlyFilter ||
    under200Filter ||
    openNowOnly ||
    cuisineFilters.length > 0;

  return (
    <div className="min-h-screen bg-surface-warm py-6 sm:py-8 px-4 sm:px-6 pb-28 md:pb-16">
      <div className="max-w-7xl mx-auto">
        {/* Page Title & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-ink/10">
          <div>
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:underline mb-1"
            >
              <MapPin className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>{isBn ? selectedLocation.bengaliName : `${selectedLocation.name}, ${selectedLocation.city}`}</span>
            </button>
            <h1
              lang={isBn ? 'bn' : 'en'}
              className={`font-heading-display font-semibold text-2xl sm:text-3xl text-ink ${
                isBn ? 'font-bengali-heading' : ''
              }`}
            >
              {isBn
                ? `${selectedLocation.bengaliName} এলাকার রেস্তোরাঁ`
                : `Restaurants in ${selectedLocation.name}`}
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted mt-1 tabular-nums">
              {isBn
                ? `${filteredRestaurants.length}টি রেস্তোরাঁ পাওয়া গেছে`
                : `${filteredRestaurants.length} kitchens available`}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative flex-1 min-w-[200px] md:w-72">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-3 stroke-[1.5]" />
              <input
                type="search"
                aria-label={t.searchPlaceholder}
                placeholder={isBn ? 'রেস্তোরাঁ বা পদ খুঁজুন' : 'Search restaurant or dish'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-9 h-10 bg-surface-50 border border-ink/15 rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1.5 w-7 h-7 rounded-lg text-ink-muted hover:text-ink flex items-center justify-center"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 bg-surface-50 border border-ink/15 rounded-xl px-3 h-10 text-xs sm:text-sm text-ink shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
              <select
                aria-label="Sort restaurants"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent focus:outline-none cursor-pointer font-medium text-ink"
              >
                <option value="recommended">{isBn ? 'জনপ্রিয় ক্রম' : 'Recommended'}</option>
                <option value="rating">{isBn ? 'সর্বোচ্চ রেটিং' : 'Highest rated'}</option>
                <option value="fastest">{isBn ? 'দ্রুত ডেলিভারি' : 'Fastest delivery'}</option>
                <option value="price-asc">{isBn ? 'কম ন্যূনতম অর্ডার' : 'Lowest min. order'}</option>
                <option value="price-desc">{isBn ? 'বেশি ন্যূনতম অর্ডার' : 'Highest min. order'}</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              aria-label="Open cuisine filters"
              className="lg:hidden h-10 px-3 rounded-xl bg-charcoal-900 text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 stroke-[1.5]" />
              <span>{isBn ? 'ফিল্টার' : 'Filters'}</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto py-4 hide-scrollbar">
          <button
            type="button"
            onClick={clearAllFilters}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-medium shrink-0 transition-colors border ${!hasActiveFilters
                ? 'bg-charcoal-900 border-charcoal-900 text-white'
                : 'bg-surface-50 border-ink/15 text-ink hover:border-ink/30'
              }`}
          >
            {isBn ? 'সব' : 'All'}
          </button>

          {[
            {
              active: fastDeliveryFilter,
              toggle: () => setFastDeliveryFilter((v) => !v),
              icon: Clock,
              label: isBn ? '৩০ মি. এর মধ্যে' : 'Under 30 min',
            },
            {
              active: minRatingFilter === 4.8,
              toggle: () => setMinRatingFilter(minRatingFilter === 4.8 ? 0 : 4.8),
              icon: Star,
              label: isBn ? '৪.৮+ রেটিং' : 'Rated 4.8+',
            },
            {
              active: freeDeliveryOnly,
              toggle: () => setFreeDeliveryOnly(!freeDeliveryOnly),
              icon: Bike,
              label: t.freeDelivery,
            },
            {
              active: offersOnlyFilter,
              toggle: () => setOffersOnlyFilter((v) => !v),
              icon: Tag,
              label: isBn ? 'অফার' : 'Has offers',
            },
            {
              active: under200Filter,
              toggle: () => setUnder200Filter((v) => !v),
              icon: null,
              label: isBn ? 'সর্বনিম্ন ≤৳২০০' : 'Min. order ≤৳200',
            },
          ].map((chip, idx) => {
            const Icon = chip.icon;
            return (
              <button
                type="button"
                key={idx}
                onClick={chip.toggle}
                aria-pressed={chip.active}
                className={`inline-flex items-center gap-1.5 px-3.5 min-h-[36px] rounded-xl text-xs font-medium shrink-0 transition-colors border ${chip.active
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : 'bg-surface-50 border-ink/15 text-ink hover:border-ink/30'
                  }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 stroke-[1.5]" />}
                <span>{chip.label}</span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-brand-700 hover:underline font-medium shrink-0 px-2 min-h-[36px]"
            >
              {t.resetFilters}
            </button>
          )}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-5 bg-surface-50 p-5 rounded-2xl border border-ink/10 self-start">
            <div className="flex items-center justify-between pb-3 border-b border-ink/10">
              <span className="font-display font-semibold text-sm text-ink inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-ink-muted stroke-[1.5]" />
                <span>{isBn ? 'ফিল্টার' : 'Filters'}</span>
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-brand-700 hover:underline font-medium"
                >
                  {t.clearLabel}
                </button>
              )}
            </div>

            <div>
              <span className="text-xs font-medium text-ink-muted block mb-2.5">
                {isBn ? 'খাবারের ধরন' : 'Cuisines'}
              </span>
              <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                {allCuisines.map((cuisine) => {
                  const isChecked = cuisineFilters.includes(cuisine);
                  return (
                    <button
                      type="button"
                      key={cuisine}
                      onClick={() => toggleCuisineFilter(cuisine)}
                      aria-pressed={isChecked}
                      className="w-full flex items-center justify-between text-xs text-ink hover:bg-surface-100 cursor-pointer px-2 py-2 rounded-lg transition-colors text-left"
                    >
                      <span>{cuisine}</span>
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${isChecked ? 'bg-brand-600 border-brand-600 text-white' : 'border-ink/25'
                          }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[2]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-ink/10 pt-4">
              <span className="text-xs font-medium text-ink-muted block mb-2.5">
                {t.minOrderLabel}
              </span>
              <div className="space-y-1.5 text-xs">
                {[
                  { label: isBn ? 'সব পরিমাণ' : 'Any minimum', val: false },
                  { label: isBn ? '৳২০০ বা কম' : '৳200 or less', val: true },
                ].map((opt, i) => (
                  <label key={i} className="flex items-center gap-2 text-ink cursor-pointer py-1">
                    <input
                      type="radio"
                      name="minOrderDesktop"
                      checked={under200Filter === opt.val}
                      onChange={() => setUnder200Filter(opt.val)}
                      className="accent-brand-600"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Restaurant Grid */}
          <div className="lg:col-span-9 space-y-6">
            {normalizedQuery && matchingOutlets.length > 0 && (
              <section aria-label={isBn ? 'মিলে যাওয়া শাখা' : 'Matching outlets'} className="space-y-3">
                <h2 className="text-sm font-semibold text-ink">
                  {isBn ? 'শাখাসমূহ' : 'Matching outlets'} ({matchingOutlets.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingOutlets.map(({ restaurant, outlet }) => (
                    <button
                      type="button"
                      key={`${restaurant.id}-${outlet.slug}`}
                      onClick={() =>
                        navigateTo('restaurant-detail', {
                          restaurantId: restaurant.id,
                          outletSlug: outlet.slug,
                        })
                      }
                      className="flex items-center gap-3 p-3 rounded-xl border border-ink/10 bg-surface-50 hover:border-brand-600/40 text-left transition-colors"
                    >
                      <FoodImage
                        src={restaurant.logo}
                        alt={`${isBn ? restaurant.bengaliName : restaurant.name} · ${isBn ? outlet.bengaliName : outlet.name}`}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">
                          {isBn ? restaurant.bengaliName : restaurant.name} · {isBn ? outlet.bengaliName : outlet.name}
                        </p>
                        <p className="text-xs text-ink-muted truncate">
                          {restaurant.cuisine.slice(0, 2).join(', ')} · {restaurant.deliveryTime}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {normalizedQuery && matchingDishes.length > 0 && (
              <section aria-label={isBn ? 'মিলে যাওয়া খাবার' : 'Matching dishes'} className="space-y-3">
                <h2 className="text-sm font-semibold text-ink">
                  {isBn ? 'মিলে যাওয়া খাবার' : 'Matching dishes'} ({matchingDishes.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {matchingDishes.map(({ item, restaurant }) => (
                    <button
                      type="button"
                      key={`${restaurant.id}-${item.id}`}
                      onClick={() => openFoodModal(item, restaurant)}
                      className="flex items-center gap-3 p-3 rounded-xl border border-ink/10 bg-surface-50 hover:border-brand-600/40 text-left transition-colors"
                    >
                      <FoodImage
                        src={item.image}
                        alt={isBn ? item.bengaliName : item.name}
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">
                          {isBn ? item.bengaliName : item.name}
                        </p>
                        <p className="text-xs text-ink-muted truncate">
                          {isBn ? restaurant.bengaliName : restaurant.name}
                        </p>
                        <p className="text-xs font-semibold text-brand-700 mt-0.5 tabular-nums">
                          {formatBDT(item.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {filteredRestaurants.length === 0 ? (
              <EmptyState
                type="search"
                title={t.noResultsTitle}
                description={t.noResultsSub}
                actionText={t.resetFilters}
                onAction={clearAllFilters}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredRestaurants.map((restaurant: Restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-charcoal-900/55 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsMobileFilterOpen(false);
          }}
        >
          <div
            ref={filterDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={isBn ? 'ফিল্টার' : 'Cuisine filters'}
            tabIndex={-1}
            className="w-full max-w-xs h-full bg-surface-50 shadow-modal p-5 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                <h3 className="font-display font-semibold text-base text-ink">
                  {isBn ? 'ফিল্টার' : 'Filters'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="w-11 h-11 rounded-xl hover:bg-surface-100 text-ink-muted flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div>
                <span className="text-xs font-medium text-ink-muted block mb-2">
                  {isBn ? 'খাবারের ধরন' : 'Cuisines'}
                </span>
                <div className="space-y-1">
                  {allCuisines.map((cuisine) => {
                    const isChecked = cuisineFilters.includes(cuisine);
                    return (
                      <button
                        type="button"
                        key={cuisine}
                        onClick={() => toggleCuisineFilter(cuisine)}
                        className="w-full flex items-center justify-between text-sm text-ink py-2 px-2 rounded-lg hover:bg-surface-100 text-left"
                      >
                        <span>{cuisine}</span>
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center ${isChecked ? 'bg-brand-600 border-brand-600 text-white' : 'border-ink/25'
                            }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[2]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-ink/10 flex gap-2.5">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 min-h-[42px] rounded-xl border border-ink/15 text-xs font-medium text-ink"
              >
                {t.resetFilters}
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 min-h-[42px] rounded-xl bg-brand-600 text-white text-xs font-medium"
              >
                {isBn ? 'প্রয়োগ করুন' : 'Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
