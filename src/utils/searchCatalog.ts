import { MenuItem, Restaurant } from '../data/khabarData';
import { getRestaurantOutlet, RestaurantOutlet } from '../data/restaurantRoutes';

export interface DishSearchMatch {
  item: MenuItem;
  restaurant: Restaurant;
}

export interface OutletSearchMatch {
  restaurant: Restaurant;
  outlet: RestaurantOutlet;
}

export interface CatalogSearchResults {
  dishes: DishSearchMatch[];
  outlets: OutletSearchMatch[];
  restaurants: Restaurant[];
  totalDishes: number;
  totalOutlets: number;
  totalRestaurants: number;
  isCapped: boolean;
}

/**
 * Normalizes Unicode (NFC), collapses whitespace, and lowercases English letters
 * while preserving Bangla script characters intact.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function tokenizeNormalized(normalized: string): string[] {
  return normalized
    .split(/[\s,.\-_/·•|()]+/)
    .filter(Boolean);
}

/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) distance.
 * Counts adjacent transpositions (e.g. "burgre" <-> "burger") as 1 edit.
 */
function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));
  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[lenA][lenB];
}

/**
 * Conservative typo matcher:
 * - Disabled for short queries (< 4 chars) to avoid unrelated noise.
 * - Allows max 1 edit for 4-5 chars, max 2 edits for >= 6 chars (requiring same leading char for 2 edits).
 */
function scoreTokenTypo(targetTokens: string[], queryToken: string): number {
  const qLen = queryToken.length;
  if (qLen < 4) return 0;

  const maxDist = qLen >= 6 ? 2 : 1;
  let bestScore = 0;

  for (const token of targetTokens) {
    if (Math.abs(token.length - qLen) > maxDist) continue;
    if (token.length < 4) continue;
    if (maxDist === 2 && token[0] !== queryToken[0]) continue;

    const dist = damerauLevenshtein(queryToken, token);
    if (dist > 0 && dist <= maxDist) {
      const candidate = dist === 1 ? 38 : 28;
      if (candidate > bestScore) bestScore = candidate;
    }
  }
  return bestScore;
}

/**
 * Scores a single text field against a normalized query:
 * Exact (120) > Word Exact (110) > Prefix (100) > Word Prefix (95) > Substring (80) > Multi-token (72) > Typo (28-38).
 */
export function scoreFieldMatch(rawField: string, normalizedQuery: string, queryTokens: string[]): number {
  if (!rawField || !normalizedQuery) return 0;
  const target = normalizeSearchText(rawField);
  if (!target) return 0;

  if (target === normalizedQuery) return 120;

  const targetTokens = tokenizeNormalized(target);
  if (targetTokens.some((t) => t === normalizedQuery)) return 110;

  if (target.startsWith(normalizedQuery)) return 100;
  if (targetTokens.some((t) => t.startsWith(normalizedQuery))) return 95;

  if (target.includes(normalizedQuery)) return 80;

  if (queryTokens.length > 1 && queryTokens.every((qt) => target.includes(qt))) {
    return 72;
  }

  let bestTypo = 0;
  for (const qt of queryTokens) {
    const s = scoreTokenTypo(targetTokens, qt);
    if (s > bestTypo) bestTypo = s;
  }
  return bestTypo;
}

export function scoreMenuItem(
  item: MenuItem,
  rawQuery: string,
  restaurant?: Restaurant,
  outlet?: RestaurantOutlet
): number {
  const q = normalizeSearchText(rawQuery);
  if (!q) return 0;
  const qTokens = tokenizeNormalized(q);

  const nameScore = Math.max(
    scoreFieldMatch(item.name, q, qTokens),
    scoreFieldMatch(item.bengaliName, q, qTokens)
  );
  if (nameScore >= 80) {
    return nameScore + (item.isPopular ? 3 : 0);
  }

  const catScore = scoreFieldMatch(item.category, q, qTokens);
  const mappedCatScore = catScore >= 80 ? 64 : catScore > 0 ? Math.min(catScore, 34) : 0;

  const descScore = scoreFieldMatch(item.description, q, qTokens);
  const mappedDescScore = descScore >= 80 ? 52 : 0;

  let parentScore = 0;
  if (restaurant) {
    const restMatch = Math.max(
      scoreFieldMatch(restaurant.name, q, qTokens),
      scoreFieldMatch(restaurant.bengaliName, q, qTokens),
      ...restaurant.cuisine.map((c) => scoreFieldMatch(c, q, qTokens))
    );
    if (restMatch >= 80) parentScore = 24;
  }
  if (outlet) {
    const outletMatch = Math.max(
      scoreFieldMatch(outlet.name, q, qTokens),
      scoreFieldMatch(outlet.bengaliName, q, qTokens)
    );
    if (outletMatch >= 80) parentScore = Math.max(parentScore, 24);
  }

  const best = Math.max(nameScore, mappedCatScore, mappedDescScore, parentScore);
  return best > 0 ? best + (item.isPopular ? 3 : 0) : 0;
}

export function scoreRestaurant(
  restaurant: Restaurant,
  rawQuery: string
): { restaurantScore: number; outletScore: number; outlet?: RestaurantOutlet } {
  const q = normalizeSearchText(rawQuery);
  if (!q) return { restaurantScore: 0, outletScore: 0 };
  const qTokens = tokenizeNormalized(q);

  const outlet = getRestaurantOutlet(restaurant.id);

  const directNameScore = Math.max(
    scoreFieldMatch(restaurant.name, q, qTokens),
    scoreFieldMatch(restaurant.bengaliName, q, qTokens)
  );

  const cuisineScore = Math.max(
    0,
    ...restaurant.cuisine.map((c) => scoreFieldMatch(c, q, qTokens))
  );
  const mappedCuisineScore = cuisineScore >= 80 ? 65 : cuisineScore > 0 ? Math.min(cuisineScore, 34) : 0;

  const categoryScore = Math.max(
    0,
    ...restaurant.menuCategories.map((c) => scoreFieldMatch(c, q, qTokens))
  );
  const mappedCategoryScore = categoryScore >= 80 ? 58 : 0;

  const outletScore = outlet
    ? Math.max(
      scoreFieldMatch(outlet.name, q, qTokens),
      scoreFieldMatch(outlet.bengaliName, q, qTokens)
    )
    : 0;

  let bestMenuDishScore = 0;
  for (const item of restaurant.menuItems) {
    const s = Math.max(
      scoreFieldMatch(item.name, q, qTokens),
      scoreFieldMatch(item.bengaliName, q, qTokens),
      scoreFieldMatch(item.category, q, qTokens) >= 80 ? 55 : 0,
      scoreFieldMatch(item.description, q, qTokens) >= 80 ? 45 : 0
    );
    if (s > bestMenuDishScore) bestMenuDishScore = s;
  }
  const mappedDishScore = bestMenuDishScore >= 80 ? 48 : bestMenuDishScore >= 45 ? 40 : bestMenuDishScore > 0 ? Math.min(bestMenuDishScore, 32) : 0;

  const restBest = Math.max(
    directNameScore,
    mappedCuisineScore,
    mappedCategoryScore,
    outletScore >= 80 ? 75 : outletScore,
    mappedDishScore
  );

  return {
    restaurantScore: restBest > 0 ? restBest + (restaurant.isPopular ? 3 : 0) : 0,
    outletScore: outletScore > 0 ? outletScore + (restaurant.isPopular ? 3 : 0) : 0,
    outlet,
  };
}

/**
 * Shared bilingual catalog search across dishes, outlets, and restaurants.
 */
export function searchKhabarCatalog(
  restaurants: Restaurant[],
  rawQuery: string,
  limits: { dishes?: number; outlets?: number; restaurants?: number } = {}
): CatalogSearchResults {
  const q = normalizeSearchText(rawQuery);
  if (!q) {
    return {
      dishes: [],
      outlets: [],
      restaurants: [],
      totalDishes: 0,
      totalOutlets: 0,
      totalRestaurants: 0,
      isCapped: false,
    };
  }

  const maxDishes = limits.dishes ?? 5;
  const maxOutlets = limits.outlets ?? 3;
  const maxRestaurants = limits.restaurants ?? 4;

  const scoredDishes: Array<{ match: DishSearchMatch; score: number }> = [];
  const scoredOutlets: Array<{ match: OutletSearchMatch; score: number }> = [];
  const scoredRestaurants: Array<{ restaurant: Restaurant; score: number }> = [];

  for (const restaurant of restaurants) {
    const { restaurantScore, outletScore, outlet } = scoreRestaurant(restaurant, q);

    if (outlet && outletScore > 0) {
      scoredOutlets.push({
        match: { restaurant, outlet },
        score: outletScore,
      });
    }

    if (restaurantScore > 0) {
      scoredRestaurants.push({
        restaurant,
        score: restaurantScore,
      });
    }

    for (const item of restaurant.menuItems) {
      const dishScore = scoreMenuItem(item, q, restaurant, outlet);
      if (dishScore > 0) {
        scoredDishes.push({
          match: { item, restaurant },
          score: dishScore,
        });
      }
    }
  }

  scoredDishes.sort((a, b) => b.score - a.score);
  scoredOutlets.sort((a, b) => b.score - a.score);
  scoredRestaurants.sort((a, b) => b.score - a.score);

  const dishes = scoredDishes.slice(0, maxDishes).map((s) => s.match);
  const outlets = scoredOutlets.slice(0, maxOutlets).map((s) => s.match);
  const matchedRestaurants = scoredRestaurants.slice(0, maxRestaurants).map((s) => s.restaurant);

  const isCapped =
    scoredDishes.length > dishes.length ||
    scoredOutlets.length > outlets.length ||
    scoredRestaurants.length > matchedRestaurants.length;

  return {
    dishes,
    outlets,
    restaurants: matchedRestaurants,
    totalDishes: scoredDishes.length,
    totalOutlets: scoredOutlets.length,
    totalRestaurants: scoredRestaurants.length,
    isCapped,
  };
}
