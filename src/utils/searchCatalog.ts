import { MenuItem, Restaurant } from '../data/khabarData';

export interface DishSearchMatch {
  item: MenuItem;
  restaurant: Restaurant;
}

export interface CatalogSearchResults {
  dishes: DishSearchMatch[];
  restaurants: Restaurant[];
}

/**
 * Shared search matcher used by both Homepage Hero Search and Header Search.
 * Matches dishes and restaurants in English and বাংলা, ranking direct name matches first.
 */
export function searchKhabarCatalog(
  restaurants: Restaurant[],
  rawQuery: string,
  limits: { dishes?: number; restaurants?: number } = {}
): CatalogSearchResults {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return { dishes: [], restaurants: [] };
  }

  const q = trimmed.toLowerCase();
  const maxDishes = limits.dishes ?? 5;
  const maxRestaurants = limits.restaurants ?? 4;

  const scoredDishes: Array<{ match: DishSearchMatch; score: number }> = [];
  const scoredRestaurants: Array<{ restaurant: Restaurant; score: number }> = [];

  for (const restaurant of restaurants) {
    const restNameLower = restaurant.name.toLowerCase();
    const restBnLower = restaurant.bengaliName.toLowerCase();
    const restDirectMatch =
      restNameLower.includes(q) ||
      restBnLower.includes(q) ||
      restaurant.bengaliName.includes(trimmed) ||
      restaurant.cuisine.some((c) => c.toLowerCase().includes(q));

    let restaurantMenuMatch = false;

    for (const item of restaurant.menuItems) {
      const nameLower = item.name.toLowerCase();
      const bnLower = item.bengaliName.toLowerCase();
      const catLower = item.category.toLowerCase();
      const descLower = item.description.toLowerCase();

      let dishScore = 0;
      if (nameLower.startsWith(q) || bnLower.startsWith(q) || item.bengaliName.startsWith(trimmed)) {
        dishScore = 100;
      } else if (nameLower.includes(q) || bnLower.includes(q) || item.bengaliName.includes(trimmed)) {
        dishScore = 80;
      } else if (catLower.includes(q) || descLower.includes(q)) {
        dishScore = 50;
      } else if (restDirectMatch) {
        dishScore = 20;
      }

      if (dishScore > 0) {
        if (dishScore >= 50) restaurantMenuMatch = true;
        scoredDishes.push({
          match: { item, restaurant },
          score: dishScore + (item.isPopular ? 5 : 0),
        });
      }
    }

    if (restDirectMatch || restaurantMenuMatch) {
      let restScore = 0;
      if (restNameLower.startsWith(q) || restBnLower.startsWith(q)) {
        restScore = 100;
      } else if (restNameLower.includes(q) || restBnLower.includes(q) || restaurant.bengaliName.includes(trimmed)) {
        restScore = 80;
      } else if (restaurant.cuisine.some((c) => c.toLowerCase().includes(q))) {
        restScore = 60;
      } else {
        restScore = 30;
      }
      scoredRestaurants.push({
        restaurant,
        score: restScore + (restaurant.isPopular ? 5 : 0),
      });
    }
  }

  scoredDishes.sort((a, b) => b.score - a.score);
  scoredRestaurants.sort((a, b) => b.score - a.score);

  return {
    dishes: scoredDishes.slice(0, maxDishes).map((s) => s.match),
    restaurants: scoredRestaurants.slice(0, maxRestaurants).map((s) => s.restaurant),
  };
}
