export interface RestaurantOutlet {
  restaurantId: string;
  slug: string;
  name: string;
  bengaliName: string;
}

const takeoutOutlet: RestaurantOutlet = {
  restaurantId: 'takeout',
  slug: 'banani',
  name: 'Banani',
  bengaliName: 'বনানী',
};

export const getRestaurantOutlet = (restaurantId: string) =>
  restaurantId === takeoutOutlet.restaurantId ? takeoutOutlet : undefined;

function safeDecodeSegment(segment?: string) {
  if (!segment) return undefined;
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function readRestaurantRoute(pathname: string) {
  const match = /^\/restaurants(?:\/([^/]+)(?:\/([^/]+))?)?\/?$/.exec(pathname);
  return match
    ? {
      restaurantId: safeDecodeSegment(match[1]),
      outletSlug: safeDecodeSegment(match[2]),
    }
    : null;
}

export function restaurantPath(restaurantId?: string, outletSlug?: string) {
  if (!restaurantId) return '/restaurants';
  const base = `/restaurants/${encodeURIComponent(restaurantId)}`;
  return outletSlug ? `${base}/${encodeURIComponent(outletSlug)}` : base;
}
