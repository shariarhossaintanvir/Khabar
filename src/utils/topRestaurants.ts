import { Restaurant } from '../data/khabarData';

/**
 * Minimum number of verified customer reviews required before a restaurant
 * can appear in the Top Restaurants ranking (prevents a single 5-star review
 * from placing a restaurant at #1).
 */
export const TOP_RESTAURANTS_MIN_REVIEWS = 5;

export const TOP_RESTAURANTS_LIMIT = 4;

export interface VerifiedRestaurantReviewAggregate {
  restaurantId: string;
  averageRating: number;
  reviewCount: number;
  isPublished?: boolean;
}

export interface RankedTopRestaurant {
  restaurant: Restaurant;
  weightedScore: number;
  averageRating: number;
  reviewCount: number;
}

/**
 * Deterministically ranks published restaurants using ONLY verified review aggregates.
 *
 * Rules:
 * - Excludes unpublished restaurants (`restaurant.isPublished === false` or `aggregate.isPublished === false`).
 * - Requires `reviewCount >= TOP_RESTAURANTS_MIN_REVIEWS`.
 * - Never falls back to legacy demo `restaurant.rating` or `restaurant.reviewsCount`.
 * - Uses Bayesian weighted rating: (R * v + C * m) / (v + m), where m = TOP_RESTAURANTS_MIN_REVIEWS.
 * - Tie-breakers: reviewCount DESC, averageRating DESC, restaurant.id ASC.
 */
export function rankTopRestaurants(
  restaurants: Restaurant[],
  verifiedAggregates: VerifiedRestaurantReviewAggregate[] | null | undefined,
  options: { minReviews?: number; limit?: number } = {}
): RankedTopRestaurant[] {
  if (!verifiedAggregates || verifiedAggregates.length === 0) {
    return [];
  }

  const minReviews = options.minReviews ?? TOP_RESTAURANTS_MIN_REVIEWS;
  const limit = options.limit ?? TOP_RESTAURANTS_LIMIT;

  const restById = new Map<string, Restaurant>();
  for (const r of restaurants) {
    if (r.isPublished !== false) {
      restById.set(r.id, r);
    }
  }

  const qualifying: Array<{
    restaurant: Restaurant;
    averageRating: number;
    reviewCount: number;
  }> = [];

  for (const agg of verifiedAggregates) {
    if (agg.isPublished === false) continue;
    const restaurant = restById.get(agg.restaurantId);
    if (!restaurant) continue;
    if (
      typeof agg.reviewCount !== 'number' ||
      !Number.isFinite(agg.reviewCount) ||
      agg.reviewCount < minReviews
    ) {
      continue;
    }
    if (
      typeof agg.averageRating !== 'number' ||
      !Number.isFinite(agg.averageRating) ||
      agg.averageRating <= 0 ||
      agg.averageRating > 5
    ) {
      continue;
    }

    qualifying.push({
      restaurant,
      averageRating: agg.averageRating,
      reviewCount: Math.floor(agg.reviewCount),
    });
  }

  if (qualifying.length === 0) {
    return [];
  }

  let totalWeightedSum = 0;
  let totalReviews = 0;
  for (const q of qualifying) {
    totalWeightedSum += q.averageRating * q.reviewCount;
    totalReviews += q.reviewCount;
  }
  const priorMean = totalReviews > 0 ? totalWeightedSum / totalReviews : 4.0;

  const ranked: RankedTopRestaurant[] = qualifying.map((q) => {
    const weightedScore =
      (q.averageRating * q.reviewCount + priorMean * minReviews) /
      (q.reviewCount + minReviews);
    return {
      restaurant: q.restaurant,
      weightedScore,
      averageRating: q.averageRating,
      reviewCount: q.reviewCount,
    };
  });

  ranked.sort((a, b) => {
    const scoreDiff = b.weightedScore - a.weightedScore;
    if (Math.abs(scoreDiff) > 1e-9) return scoreDiff;
    if (b.reviewCount !== a.reviewCount) return b.reviewCount - a.reviewCount;
    const ratingDiff = b.averageRating - a.averageRating;
    if (Math.abs(ratingDiff) > 1e-9) return ratingDiff;
    return a.restaurant.id.localeCompare(b.restaurant.id);
  });

  return ranked.slice(0, limit);
}

/**
 * Explicit local-only preview fixture (only active when `?topRestaurantsPreview=1` is passed).
 * Never used for default/production customer views.
 */
export function getExplicitPreviewReviewAggregates(): VerifiedRestaurantReviewAggregate[] {
  if (!import.meta.env.DEV) return [];
  if (typeof window === 'undefined') return [];
  try {
    const custom = (window as any).__KHABAR_VERIFIED_REVIEWS__;
    if (Array.isArray(custom)) {
      return custom;
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get('topRestaurantsPreview') === '1') {
      return [
        { restaurantId: 'kacchi-bhai', averageRating: 4.85, reviewCount: 42 },
        { restaurantId: 'takeout', averageRating: 4.80, reviewCount: 38 },
        { restaurantId: 'sultans-dine', averageRating: 4.75, reviewCount: 25 },
        { restaurantId: 'star-kabab', averageRating: 4.70, reviewCount: 18 },
        { restaurantId: 'chillox', averageRating: 5.0, reviewCount: 1 }, // Below min threshold (excluded)
      ];
    }
  } catch { }
  return [];
}
