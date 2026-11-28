import React, { useState } from 'react';
import { Plus, Star } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { RestaurantCard } from '../common/RestaurantCard';
import { EmptyState } from '../common/EmptyState';
import { FoodImage } from '../common/FoodImage';

export const FavoritesView: React.FC = () => {
  const {
    restaurants,
    favoriteRestaurantIds,
    openFoodModal,
    navigateTo,
    formatBDT,
    language,
    t,
  } = useKhabar();

  const isBn = language === 'bn';
  const [activeTab, setActiveTab] = useState<'RESTAURANTS' | 'FOODS'>('RESTAURANTS');

  const favRestaurants = restaurants.filter((r) => favoriteRestaurantIds.includes(r.id));
  const favDishes = (favRestaurants.length > 0 ? favRestaurants : restaurants.slice(0, 3)).flatMap((rest) =>
    rest.menuItems
      .filter((m) => m.isPopular)
      .slice(0, 2)
      .map((item) => ({ item, restaurant: rest }))
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 pb-28 md:pb-12">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">{t.favoritesTitle}</h1>
          <p className="text-sm text-ink-muted mt-1">
            {isBn
              ? 'দ্রুত পুনঃঅর্ডারের জন্য সংরক্ষিত রেস্তোরাঁ ও জনপ্রিয় পদ।'
              : 'Saved kitchens and popular dishes kept handy for quick ordering.'}
          </p>
        </div>

        <div className="flex items-center gap-2" role="tablist" aria-label={t.favoritesTitle}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'RESTAURANTS'}
            onClick={() => setActiveTab('RESTAURANTS')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              activeTab === 'RESTAURANTS'
                ? 'bg-ink text-surface-50 border-ink'
                : 'bg-surface-50 text-ink-muted border-border hover:text-ink'
            }`}
          >
            {isBn ? `রেস্তোরাঁ (${favRestaurants.length})` : `Kitchens (${favRestaurants.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'FOODS'}
            onClick={() => setActiveTab('FOODS')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              activeTab === 'FOODS'
                ? 'bg-ink text-surface-50 border-ink'
                : 'bg-surface-50 text-ink-muted border-border hover:text-ink'
            }`}
          >
            {isBn ? `জনপ্রিয় পদ (${favDishes.length})` : `Dishes (${favDishes.length})`}
          </button>
        </div>
      </header>

      {activeTab === 'RESTAURANTS' ? (
        favRestaurants.length === 0 ? (
          <EmptyState
            type="favorites"
            title={isBn ? 'এখনো কোনো রেস্তোরাঁ সংরক্ষিত নেই' : 'No saved kitchens yet'}
            description={
              isBn
                ? 'পছন্দের রেস্তোরাঁর হার্ট আইকনে ট্যাপ করে এখানে সংরক্ষণ করুন।'
                : 'Tap the heart button on any restaurant card to save it here.'
            }
            actionText={t.exploreFood}
            onAction={() => navigateTo('restaurants')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favRestaurants.map((rest) => (
              <RestaurantCard key={rest.id} restaurant={rest} />
            ))}
          </div>
        )
      ) : favDishes.length === 0 ? (
        <EmptyState
          type="favorites"
          title={isBn ? 'কোনো পদ পাওয়া যায়নি' : 'No dishes available'}
          description={isBn ? 'মেনু থেকে খাবার দেখুন।' : 'Browse restaurants to explore signature dishes.'}
          actionText={t.exploreFood}
          onAction={() => navigateTo('restaurants')}
        />
      ) : (
        <div className="space-y-3">
          {favRestaurants.length === 0 && (
            <p className="text-xs text-ink-muted">
              {isBn
                ? 'আপনি এখনো রেস্তোরাঁ সেভ করেননি—নিচে জনপ্রিয় পদ দেখানো হচ্ছে।'
                : 'Showing popular dishes from top kitchens until you save your own favorites.'}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favDishes.map(({ item, restaurant }) => (
              <article
                key={`${restaurant.id}-${item.id}`}
                className="khabar-card rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-100 shrink-0">
                    <FoodImage
                      src={item.image}
                      alt={isBn ? item.bengaliName : item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-medium text-ink-muted truncate">
                      {isBn ? restaurant.bengaliName : restaurant.name}
                    </p>
                    <h2 className="text-sm sm:text-base font-bold text-ink truncate">
                      {isBn ? item.bengaliName : item.name}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                      <span className="font-bold text-ink text-sm">{formatBDT(item.price)}</span>
                      {item.rating && (
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openFoodModal(item, restaurant)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors inline-flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addToCartBtn}</span>
                </button>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
