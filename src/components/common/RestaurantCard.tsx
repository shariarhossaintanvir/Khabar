import React from 'react';
import { Heart, Clock, Bike, Star } from 'lucide-react';
import { Restaurant } from '../../data/khabarData';
import { useKhabar } from '../../context/KhabarContext';
import { FoodImage } from './FoodImage';

interface RestaurantCardProps {
  restaurant: Restaurant;
  compact?: boolean;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant, compact = false }) => {
  const {
    openRestaurantDetail,
    toggleFavoriteRestaurant,
    isRestaurantFavorited,
    formatBDT,
    language,
    t,
  } = useKhabar();

  const isFav = isRestaurantFavorited(restaurant.id);
  const isBn = language === 'bn';

  return (
    <article
      className="khabar-card rounded-2xl overflow-hidden flex flex-col justify-between group"
    >
      {/* Image + Favorite action */}
      <div className={`relative w-full overflow-hidden bg-surface-100 ${compact ? 'h-36' : 'h-44'}`}>
        <button
          type="button"
          onClick={() => openRestaurantDetail(restaurant.id)}
          className="w-full h-full block text-left"
          aria-label={`Open ${restaurant.name}`}
        >
          <FoodImage
            src={restaurant.coverImage}
            alt={isBn ? restaurant.bengaliName : restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/55 via-transparent to-transparent pointer-events-none" />
        </button>

        {/* Single primary badge */}
        {restaurant.offerText ? (
          <span className="absolute bottom-2.5 left-2.5 text-xs font-medium text-white bg-brand-600 px-2.5 py-1 rounded-lg pointer-events-none">
            {restaurant.offerText}
          </span>
        ) : (restaurant.deliveryFee === 0 || restaurant.freeDelivery) ? (
          <span className="absolute bottom-2.5 left-2.5 text-xs font-medium text-white bg-emerald-700 px-2.5 py-1 rounded-lg pointer-events-none">
            {t.freeDelivery}
          </span>
        ) : null}

        {!restaurant.isOpen && (
          <span className="absolute top-2.5 left-2.5 text-xs font-medium text-white bg-charcoal-900/85 px-2.5 py-1 rounded-lg pointer-events-none">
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
          className="absolute top-2.5 right-2.5 w-10 h-10 rounded-xl bg-surface-50/95 text-ink hover:text-brand-600 flex items-center justify-center border border-ink/10 transition-colors"
        >
          <Heart className={`w-4 h-4 stroke-[1.75] ${isFav ? 'fill-brand-600 text-brand-600' : ''}`} />
        </button>
      </div>

      {/* Consistent reading order: Name -> Cuisine -> Delivery & Fee meta */}
      <button
        type="button"
        onClick={() => openRestaurantDetail(restaurant.id)}
        className="p-4 flex-1 flex flex-col justify-between text-left w-full"
      >
        <div className="w-full">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                className={`font-display font-semibold text-base text-ink group-hover:text-brand-700 transition-colors leading-snug truncate ${
                  isBn ? 'font-bengali-heading' : ''
                }`}
              >
                {isBn ? restaurant.bengaliName : restaurant.name}
              </h3>
              <span className="text-xs text-ink-muted block truncate mt-0.5 font-bengali">
                {isBn ? restaurant.name : restaurant.bengaliName}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink bg-surface-100 border border-ink/10 px-2 py-0.5 rounded-md tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 stroke-[1.5]" />
              <span>{restaurant.rating}</span>
            </span>
          </div>

          <p className="text-xs text-ink-muted mt-2 line-clamp-1">
            {restaurant.cuisine.slice(0, 3).join(' · ')}
          </p>
        </div>

        <div className="w-full pt-3 mt-3 border-t border-ink/10 flex items-center justify-between gap-2 text-xs text-ink-light tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
            <span>{restaurant.deliveryTime}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bike className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
            <span>
              {restaurant.deliveryFee === 0 || restaurant.freeDelivery
                ? t.freeDelivery
                : formatBDT(restaurant.deliveryFee)}
            </span>
          </span>
        </div>
      </button>
    </article>
  );
};
