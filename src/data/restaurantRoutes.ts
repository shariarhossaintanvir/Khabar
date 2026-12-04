const takeoutOutlet = {
  restaurantId: 'takeout',
  slug: 'banani',
  name: 'Banani',
  bengaliName: 'বনানী',
};

export const getRestaurantOutlet = (restaurantId: string) =>
  restaurantId === takeoutOutlet.restaurantId ? takeoutOutlet : undefined;

export function readRestaurantRoute(pathname: string) {
  const match = /^\/restaurants(?:\/([^/]+)(?:\/([^/]+))?)?\/?$/.exec(pathname);
  return match
    ? {
        restaurantId: match[1] ? decodeURIComponent(match[1]) : undefined,
        outletSlug: match[2] ? decodeURIComponent(match[2]) : undefined,
      }
    : null;
}

export function restaurantPath(restaurantId?: string, outletSlug?: string) {
  if (!restaurantId) return '/restaurants';
  const base = `/restaurants/${encodeURIComponent(restaurantId)}`;
  return outletSlug ? `${base}/${encodeURIComponent(outletSlug)}` : base;
}
