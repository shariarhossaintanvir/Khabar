import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { RESTAURANTS, Restaurant, MenuItem, AddOnOption, RestaurantReview } from '../data/khabarData';

export interface DatabaseRestaurantRow {
  id: string;
  name: string;
  bengali_name: string;
  logo: string;
  cover_image: string;
  cuisine: string[];
  rating: number;
  reviews_count: number;
  delivery_time: string;
  delivery_fee: number;
  minimum_order: number;
  distance: string;
  offer_text: string | null;
  free_delivery: boolean;
  is_featured: boolean;
  is_popular: boolean;
  is_open: boolean;
  address: string;
  opening_hours: string;
  about_text: string;
  display_order: number;
  is_published: boolean;
}

export interface DatabaseCategoryRow {
  id: string;
  restaurant_id: string;
  name: string;
  bengali_name: string;
  display_order: number;
}

export interface DatabaseMenuItemRow {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  category: string;
  name: string;
  bengali_name: string;
  description: string;
  price: number;
  original_price: number | null;
  image: string;
  rating: number;
  reviews_count: number;
  is_popular: boolean;
  is_spicy: boolean;
  is_veg: boolean;
  is_available: boolean;
  restock_at?: string | null;
  display_order: number;
  sauces: string[];
  is_published: boolean;
}

export interface DatabaseItemSizeRow {
  id: string;
  menu_item_id: string;
  size_id: string;
  name: string;
  extra_price: number;
  display_order: number;
}

export interface DatabaseItemAddonRow {
  id: string;
  menu_item_id: string;
  addon_id: string;
  name: string;
  price: number;
  display_order: number;
}

export interface FetchCatalogResult {
  restaurants: Restaurant[];
  isFromSupabase: boolean;
  error?: string;
}

/**
 * Cache of demo reviews to preserve rich review lists for UI display.
 */
const DEMO_REVIEWS_BY_RESTAURANT: Record<string, RestaurantReview[]> = {};
for (const r of RESTAURANTS) {
  DEMO_REVIEWS_BY_RESTAURANT[r.id] = r.reviews || [];
}

/**
 * Fetches catalog tables from Supabase and transforms them into domain models.
 * If Supabase is unconfigured, immediately returns the canonical demo catalog.
 * If fetch fails, throws an error so the caller can display error & retry states.
 */
export async function fetchKhabarCatalog(): Promise<FetchCatalogResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      restaurants: RESTAURANTS,
      isFromSupabase: false,
    };
  }

  // Fetch all 5 catalog tables in parallel
  const [
    restaurantsRes,
    categoriesRes,
    itemsRes,
    sizesRes,
    addonsRes,
  ] = await Promise.all([
    supabase
      .from('restaurants')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('menu_categories')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('menu_items')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('menu_item_sizes')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('menu_item_addons')
      .select('*')
      .order('display_order', { ascending: true }),
  ]);

  // If any query failed (e.g. table not created, permission denied, network error)
  if (restaurantsRes.error) {
    throw new Error(`Failed to load restaurants: ${restaurantsRes.error.message}`);
  }
  if (categoriesRes.error) {
    throw new Error(`Failed to load menu categories: ${categoriesRes.error.message}`);
  }
  if (itemsRes.error) {
    throw new Error(`Failed to load menu items: ${itemsRes.error.message}`);
  }
  if (sizesRes.error) {
    throw new Error(`Failed to load menu item sizes: ${sizesRes.error.message}`);
  }
  if (addonsRes.error) {
    throw new Error(`Failed to load menu item addons: ${addonsRes.error.message}`);
  }

  const rawRestaurants = (restaurantsRes.data || []) as DatabaseRestaurantRow[];
  const rawCategories = (categoriesRes.data || []) as DatabaseCategoryRow[];
  const rawItems = (itemsRes.data || []) as DatabaseMenuItemRow[];
  const rawSizes = (sizesRes.data || []) as DatabaseItemSizeRow[];
  const rawAddons = (addonsRes.data || []) as DatabaseItemAddonRow[];

  // Group sizes by menu_item_id
  const sizesByItemId = new Map<string, Array<{ id: string; name: string; extraPrice: number }>>();
  for (const s of rawSizes) {
    const arr = sizesByItemId.get(s.menu_item_id) || [];
    arr.push({
      id: s.size_id || s.id,
      name: s.name,
      extraPrice: Number(s.extra_price) || 0,
    });
    sizesByItemId.set(s.menu_item_id, arr);
  }

  // Group addons by menu_item_id
  const addonsByItemId = new Map<string, AddOnOption[]>();
  for (const a of rawAddons) {
    const arr = addonsByItemId.get(a.menu_item_id) || [];
    arr.push({
      id: a.addon_id || a.id,
      name: a.name,
      price: Number(a.price) || 0,
    });
    addonsByItemId.set(a.menu_item_id, arr);
  }

  // Group categories by restaurant_id
  const categoriesByRestId = new Map<string, string[]>();
  for (const c of rawCategories) {
    const arr = categoriesByRestId.get(c.restaurant_id) || [];
    if (!arr.includes(c.name)) {
      arr.push(c.name);
    }
    categoriesByRestId.set(c.restaurant_id, arr);
  }

  // Group items by restaurant_id
  const itemsByRestId = new Map<string, MenuItem[]>();
  for (const itemRow of rawItems) {
    const restName =
      rawRestaurants.find((r) => r.id === itemRow.restaurant_id)?.name || 'Restaurant';

    const item: MenuItem = {
      id: itemRow.id,
      name: itemRow.name,
      bengaliName: itemRow.bengali_name,
      description: itemRow.description || '',
      price: Number(itemRow.price) || 0,
      originalPrice: itemRow.original_price != null ? Number(itemRow.original_price) : undefined,
      category: itemRow.category,
      image: itemRow.image,
      rating: itemRow.rating != null ? Number(itemRow.rating) : undefined,
      reviewsCount: itemRow.reviews_count != null ? Number(itemRow.reviews_count) : undefined,
      isPopular: Boolean(itemRow.is_popular),
      isSpicy: Boolean(itemRow.is_spicy),
      isVeg: Boolean(itemRow.is_veg),
      isAvailable: itemRow.is_available !== false,
      restockAt: itemRow.restock_at ?? null,
      restaurantId: itemRow.restaurant_id,
      restaurantName: restName,
      sizes: sizesByItemId.get(itemRow.id) || undefined,
      sauces: Array.isArray(itemRow.sauces) && itemRow.sauces.length > 0 ? itemRow.sauces : undefined,
      addOns: addonsByItemId.get(itemRow.id) || undefined,
    };

    const arr = itemsByRestId.get(itemRow.restaurant_id) || [];
    arr.push(item);
    itemsByRestId.set(itemRow.restaurant_id, arr);
  }

  // Assemble hydrated Restaurant objects
  const assembledRestaurants: Restaurant[] = rawRestaurants.map((rRow) => {
    const menuItems = itemsByRestId.get(rRow.id) || [];
    const definedCategories = categoriesByRestId.get(rRow.id) || [];

    // Ensure category list includes all categories represented by menu items
    const categorySet = new Set(definedCategories);
    menuItems.forEach((m) => {
      if (m.category && !categorySet.has(m.category)) {
        categorySet.add(m.category);
      }
    });

    return {
      id: rRow.id,
      name: rRow.name,
      bengaliName: rRow.bengali_name || rRow.name,
      logo: rRow.logo,
      coverImage: rRow.cover_image,
      cuisine: Array.isArray(rRow.cuisine) ? rRow.cuisine : [],
      rating: Number(rRow.rating) || 0,
      reviewsCount: Number(rRow.reviews_count) || 0,
      deliveryTime: rRow.delivery_time || '25–35 min',
      deliveryFee: Number(rRow.delivery_fee) || 0,
      minimumOrder: Number(rRow.minimum_order) || 0,
      distance: rRow.distance || '1.0 km',
      offerText: rRow.offer_text || undefined,
      freeDelivery: Boolean(rRow.free_delivery),
      isFeatured: Boolean(rRow.is_featured),
      isPopular: Boolean(rRow.is_popular),
      isOpen: Boolean(rRow.is_open),
      isPublished: rRow.is_published !== false,
      address: rRow.address || '',
      openingHours: rRow.opening_hours || '',
      aboutText: rRow.about_text || '',
      menuCategories: Array.from(categorySet),
      menuItems,
      reviews: DEMO_REVIEWS_BY_RESTAURANT[rRow.id] || [],
    };
  });

  return {
    restaurants: assembledRestaurants,
    isFromSupabase: true,
  };
}

/**
 * Updates a menu item's attributes (e.g. price, isAvailable, name) in Supabase.
 * In connected mode, mutation is evaluated against PostgreSQL RLS policies
 * ensuring only authorized managers (Admin or assigned Kitchen staff) can update it.
 */
export async function updateMenuItemInDatabase(
  itemId: string,
  restaurantId: string,
  updates: Partial<MenuItem>
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: true };
  }

  const payload: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.bengaliName !== undefined) payload.bengali_name = updates.bengaliName;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.price !== undefined) payload.price = updates.price;
  if (updates.originalPrice !== undefined) payload.original_price = updates.originalPrice;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.image !== undefined) payload.image = updates.image;
  if (updates.isPopular !== undefined) payload.is_popular = updates.isPopular;
  if (updates.isSpicy !== undefined) payload.is_spicy = updates.isSpicy;
  if (updates.isVeg !== undefined) payload.is_veg = updates.isVeg;
  if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
  if (updates.restockAt !== undefined) {
    payload.restock_at = updates.restockAt;
  } else if (updates.isAvailable === true) {
    payload.restock_at = null;
  }
  if (updates.sauces !== undefined) payload.sauces = updates.sauces;

  const { error } = await supabase
    .from('menu_items')
    .update(payload)
    .eq('id', itemId)
    .eq('restaurant_id', restaurantId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

/**
 * Adds a new menu item to Supabase.
 */
export async function addMenuItemInDatabase(
  restaurantId: string,
  item: MenuItem
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: true };
  }

  const payload = {
    id: item.id,
    restaurant_id: restaurantId,
    category: item.category,
    name: item.name,
    bengali_name: item.bengaliName || item.name,
    description: item.description || '',
    price: item.price,
    original_price: item.originalPrice ?? null,
    image: item.image || '',
    rating: item.rating ?? 4.5,
    reviews_count: item.reviewsCount ?? 0,
    is_popular: Boolean(item.isPopular),
    is_spicy: Boolean(item.isSpicy),
    is_veg: Boolean(item.isVeg),
    is_available: item.isAvailable !== false,
    sauces: item.sauces || [],
    is_published: true,
    display_order: 99,
  };

  const { error } = await supabase.from('menu_items').insert(payload);
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

/**
 * Deletes a menu item from Supabase.
 */
export async function deleteMenuItemInDatabase(
  itemId: string,
  restaurantId: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: true };
  }

  const { error } = await supabase
    .from('menu_items')
    .delete()
    .eq('id', itemId)
    .eq('restaurant_id', restaurantId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

/**
 * Toggles restaurant open status in Supabase.
 */
export async function updateRestaurantOpenInDatabase(
  restaurantId: string,
  isOpen: boolean
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: true };
  }

  const { error } = await supabase
    .from('restaurants')
    .update({ is_open: isOpen, updated_at: new Date().toISOString() })
    .eq('id', restaurantId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}
