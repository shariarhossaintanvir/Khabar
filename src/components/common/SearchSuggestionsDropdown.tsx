import React from 'react';
import { Utensils, Store, Star, SearchX, ArrowRight, MapPin } from 'lucide-react';
import { Restaurant } from '../../data/khabarData';
import { useKhabar } from '../../context/KhabarContext';
import {
  CatalogSearchResults,
  DishSearchMatch,
  OutletSearchMatch,
} from '../../utils/searchCatalog';
import { FoodImage } from './FoodImage';

interface SearchSuggestionsDropdownProps {
  id: string;
  isOpen: boolean;
  query: string;
  results: CatalogSearchResults;
  activeIndex: number;
  onHoverIndex: (index: number) => void;
  onSelectDish: (match: DishSearchMatch) => void;
  onSelectOutlet?: (match: OutletSearchMatch) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onViewAll?: () => void;
}

export const SearchSuggestionsDropdown: React.FC<SearchSuggestionsDropdownProps> = ({
  id,
  isOpen,
  query,
  results,
  activeIndex,
  onHoverIndex,
  onSelectDish,
  onSelectOutlet,
  onSelectRestaurant,
  onViewAll,
}) => {
  const { language, formatBDT } = useKhabar();
  const isBn = language === 'bn';
  const trimmed = query.trim();

  if (!isOpen || !trimmed) return null;

  const hasDishes = results.dishes.length > 0;
  const hasOutlets = results.outlets.length > 0;
  const hasRestaurants = results.restaurants.length > 0;
  const hasAny = hasDishes || hasOutlets || hasRestaurants;

  return (
    <div
      id={id}
      role="listbox"
      aria-label={isBn ? 'খোঁজার ফলাফল' : 'Search suggestions'}
      className="absolute top-full left-0 right-0 mt-1.5 bg-surface-50 rounded-xl shadow-popover border border-ink/15 p-1.5 z-50 max-h-[70vh] overflow-y-auto"
    >
      {!hasAny ? (
        <div className="px-3 py-5 text-center space-y-1">
          <div className="w-9 h-9 rounded-lg bg-surface-100 text-ink-muted flex items-center justify-center mx-auto mb-2">
            <SearchX className="w-4 h-4 stroke-[1.5]" />
          </div>
          <p className={`text-sm font-medium text-ink ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? `“${trimmed}” এর জন্য কোনো ফলাফল পাওয়া যায়নি`
              : `No results found for “${trimmed}”`}
          </p>
          <p className={`text-xs text-ink-muted ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? 'অন্য কোনো খাবার, শাখা বা রেস্টুরেন্টের নাম লিখে দেখুন'
              : 'Try searching for another dish, outlet, or restaurant name'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {hasDishes && (
            <div>
              <div className="px-2.5 py-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <Utensils className="w-3.5 h-3.5 text-brand-600 stroke-[1.75]" />
                <span className={isBn ? 'font-bengali' : ''}>{isBn ? 'খাবার' : 'Dishes'}</span>
              </div>
              <div className="space-y-0.5">
                {results.dishes.map((match, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      key={`${match.restaurant.id}-${match.item.id}`}
                      onMouseEnter={() => onHoverIndex(idx)}
                      onClick={() => onSelectDish(match)}
                      className={`w-full flex items-center gap-3 p-2 min-h-[48px] rounded-lg text-left transition-colors ${
                        isActive ? 'bg-brand-50/80 text-ink' : 'hover:bg-surface-100 text-ink'
                      }`}
                    >
                      <FoodImage
                        src={match.item.image}
                        alt={isBn ? match.item.bengaliName : match.item.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          lang={isBn ? 'bn' : 'en'}
                          className={`font-semibold text-sm text-ink block truncate ${
                            isBn ? 'font-bengali' : 'font-sans'
                          }`}
                        >
                          {isBn ? match.item.bengaliName : match.item.name}
                        </span>
                        <span
                          lang={isBn ? 'bn' : 'en'}
                          className={`text-xs text-ink-muted block truncate ${
                            isBn ? 'font-bengali' : 'font-sans'
                          }`}
                        >
                          {isBn ? match.restaurant.bengaliName : match.restaurant.name}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-brand-700 tabular-nums shrink-0">
                        {formatBDT(match.item.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasOutlets && (
            <div className={hasDishes ? 'border-t border-ink/10 pt-1.5' : ''}>
              <div className="px-2.5 py-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <MapPin className="w-3.5 h-3.5 text-brand-600 stroke-[1.75]" />
                <span className={isBn ? 'font-bengali' : ''}>{isBn ? 'শাখা' : 'Outlets'}</span>
              </div>
              <div className="space-y-0.5">
                {results.outlets.map((match, idx) => {
                  const optionIndex = results.dishes.length + idx;
                  const isActive = activeIndex === optionIndex;
                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      key={`${match.restaurant.id}-${match.outlet.slug}`}
                      onMouseEnter={() => onHoverIndex(optionIndex)}
                      onClick={() =>
                        onSelectOutlet
                          ? onSelectOutlet(match)
                          : onSelectRestaurant(match.restaurant)
                      }
                      className={`w-full flex items-center gap-3 p-2 min-h-[48px] rounded-lg text-left transition-colors ${
                        isActive ? 'bg-brand-50/80 text-ink' : 'hover:bg-surface-100 text-ink'
                      }`}
                    >
                      <FoodImage
                        src={match.restaurant.logo}
                        alt={`${isBn ? match.restaurant.bengaliName : match.restaurant.name} · ${isBn ? match.outlet.bengaliName : match.outlet.name}`}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          lang={isBn ? 'bn' : 'en'}
                          className={`font-semibold text-sm text-ink block truncate ${
                            isBn ? 'font-bengali' : 'font-sans'
                          }`}
                        >
                          {isBn ? match.restaurant.bengaliName : match.restaurant.name}
                          {' · '}
                          {isBn ? match.outlet.bengaliName : match.outlet.name}
                        </span>
                        <span className="text-xs text-ink-muted block truncate">
                          {isBn ? 'সরাসরি শাখার মেনু' : 'Direct outlet page'} · {match.restaurant.deliveryTime}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasRestaurants && (
            <div className={hasDishes || hasOutlets ? 'border-t border-ink/10 pt-1.5' : ''}>
              <div className="px-2.5 py-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                <Store className="w-3.5 h-3.5 text-brand-600 stroke-[1.75]" />
                <span className={isBn ? 'font-bengali' : ''}>{isBn ? 'রেস্টুরেন্ট' : 'Restaurants'}</span>
              </div>
              <div className="space-y-0.5">
                {results.restaurants.map((rest, idx) => {
                  const optionIndex = results.dishes.length + results.outlets.length + idx;
                  const isActive = activeIndex === optionIndex;
                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      key={rest.id}
                      onMouseEnter={() => onHoverIndex(optionIndex)}
                      onClick={() => onSelectRestaurant(rest)}
                      className={`w-full flex items-center gap-3 p-2 min-h-[48px] rounded-lg text-left transition-colors ${
                        isActive ? 'bg-brand-50/80 text-ink' : 'hover:bg-surface-100 text-ink'
                      }`}
                    >
                      <FoodImage
                        src={rest.logo}
                        alt={isBn ? rest.bengaliName : rest.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          lang={isBn ? 'bn' : 'en'}
                          className={`font-semibold text-sm text-ink block truncate ${
                            isBn ? 'font-bengali' : 'font-sans'
                          }`}
                        >
                          {isBn ? rest.bengaliName : rest.name}
                        </span>
                        <span className="text-xs text-ink-muted block truncate">
                          {rest.cuisine.slice(0, 2).join(', ')} · {rest.deliveryTime}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-ink tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 stroke-[1.5]" />
                        {rest.rating}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {onViewAll && (
            <div className="border-t border-ink/10 pt-1">
              <button
                type="button"
                onClick={onViewAll}
                className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-brand-700 hover:bg-brand-50/70 flex items-center justify-between transition-colors"
              >
                <span className={isBn ? 'font-bengali' : ''}>
                  {isBn
                    ? `সব ফলাফল দেখুন (${results.totalDishes + results.totalRestaurants})`
                    : results.isCapped
                    ? `View all results (${results.totalDishes + results.totalRestaurants})`
                    : 'View all results'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
