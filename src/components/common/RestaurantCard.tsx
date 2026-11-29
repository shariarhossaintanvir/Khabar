import React from 'react';
import { Heart, Clock, Bike, Star } from 'lucide-react';
import { Restaurant } from '../../data/khabarData';
import { useKhabar } from '../../context/KhabarContext';
import { FoodImage } from './FoodImage';
import { FREE_DELIVERY_THRESHOLD, resolveDeliveryPricing } from '../../security/orderEngine';

interface RestaurantCardProps {
  restaurant: Restaurant;
  compact?: boolean;
  priority?: boolean;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  compact = false,
  priority = false,
}) => {
  const {
    openRestaurantDetail,
    toggleFavoriteRestaurant,
    isRestaurantFavorited,
    selectedLocation,
    formatBDT,
    language,
    t,
  } = useKhabar();

  const isFav = isRestaurantFavorited(restaurant.id);
  const isBn = language === 'bn';
  const deliveryPricing = resolveDeliveryPricing({
    restaurant,
    subtotal: 0,
    locationDeliveryFee: selectedLocation.deliveryFee,
  });
  const isFreeDelivery = deliveryPricing.isFreeDelivery;

  return (
    <article className="khabar-card rounded-2xl overflow-hidden flex flex-col justify-between group">
      {/* Photo + solid flat status/favorite controls (no gradient overlays) */}
      <div className={`relative w-full overflow-hidden bg-surface-100 ${compact ? 'h-28 sm:h-32' : 'h-32 sm:h-40'}`}>
        <button
          type="button"
          onClick={() => openRestaurantDetail(restaurant.id)}
          className="w-full h-full block text-left"
          aria-label={`Open ${restaurant.name}`}
        >
          <FoodImage
            src={restaurant.coverImage}
            alt={isBn ? restaurant.bengaliName : restaurant.name}
            loading={priority ? 'eager' : 'lazy'}
            className="w-full h-full object-cover"
          />
        </button>

        {restaurant.offerText ? (
          <span className="absolute bottom-2 left-2 caption-3 text-white bg-brand-600 px-2.5 py-1 rounded-lg pointer-events-none">
            {restaurant.offerText}
          </span>
        ) : isFreeDelivery ? (
          <span className="absolute bottom-2 left-2 caption-3 text-white bg-emerald-800 px-2.5 py-1 rounded-lg pointer-events-none">
            {t.freeDelivery}
          </span>
        ) : null}

        {!restaurant.isOpen && (
          <span className="absolute top-2 left-2 caption-3 text-white bg-charcoal-900 px-2.5 py-1 rounded-lg pointer-events-none">
            {t.closedNow}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteRestaurant(restaurant.id);
          }}
          aria-label={isFav ? `Remove ${restaurant.name} from favorites` : `Save ${restaurant.name} to favorites`}
          aria-pressed={isFav}
          className="absolute top-2 right-2 w-10 h-10 rounded-lg bg-surface-50 text-ink hover:text-brand-600 active:scale-[0.95] flex items-center justify-center border border-ink/15 transition-transform duration-100"
        >
          {isFav && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full p-1.5 pointer-events-none"
            >
              <path
                d="M6 12C6 7.5 10.5 5 16 6.5"
                stroke="#d6381c"
                strokeWidth="1.75"
                strokeLinecap="round"
                className="animate-khabar-heart-arc"
              />
            </svg>
          )}
          <Heart className={`w-4 h-4 stroke-[1.5] transition-colors duration-150 ${isFav ? 'fill-brand-600 text-brand-600' : ''}`} />
        </button>
      </div>

      {/* Glanceable card body: Name -> Cuisine -> Delivery Time & Fee bar */}
      <button
        type="button"
        onClick={() => openRestaurantDetail(restaurant.id)}
        className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3 text-left w-full"
      >
        <div className="w-full">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                lang={isBn ? 'bn' : 'en'}
                className={`title-3 font-semibold text-ink group-hover:text-brand-700 transition-colors duration-300 ease-craft truncate ${
                  isBn ? 'font-bengali' : 'font-sans'
                }`}
              >
                {isBn ? restaurant.bengaliName : restaurant.name}
              </h3>
              <span
                lang={isBn ? 'en' : 'bn'}
                className={`caption-5 text-ink-muted block truncate mt-0.5 ${
                  isBn ? 'font-sans' : 'font-bengali'
                }`}
              >
                {isBn ? restaurant.name : restaurant.bengaliName}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 caption-4 text-ink bg-surface-100 border border-ink/10 px-2 py-0.5 rounded-md tabular-nums shrink-0">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500 stroke-[1.5]" />
              <span>{restaurant.rating}</span>
            </span>
          </div>

          <p className="caption-5 text-ink-muted mt-1.5 line-clamp-1">
            {restaurant.cuisine.slice(0, 3).join(' · ')}
          </p>
        </div>

        {/* High-contrast delivery time + fee strip (no single-sided card border) */}
        <div className="w-full px-3 py-2 rounded-lg bg-surface-100 flex items-center justify-between gap-2 tabular-nums">
          <span className="inline-flex items-center gap-1.5 caption-3 text-ink">
            <Clock className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
            <span>{restaurant.deliveryTime}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 caption-3 shrink-0 whitespace-nowrap ${isFreeDelivery ? 'text-emerald-800' : 'text-ink'
              }`}
          >
            <Bike className="w-4 h-4 text-ink-muted shrink-0 stroke-[1.5]" />
            <span>
              {isFreeDelivery
                ? t.freeDelivery
                : `${formatBDT(deliveryPricing.deliveryFee)} · ${isBn ? `${formatBDT(FREE_DELIVERY_THRESHOLD)}+ ফ্রি` : `Free ${formatBDT(FREE_DELIVERY_THRESHOLD)}+`}`}
            </span>
          </span>
        </div>
      </button>
    </article>
  );
};
