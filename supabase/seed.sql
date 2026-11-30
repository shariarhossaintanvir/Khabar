-- ==============================================================================
-- KHABAR — Catalog Repeatable Seed Data
-- Target: khabar-dev (Supabase Project)
-- Idempotent: Safe to re-run; uses ON CONFLICT (id) DO UPDATE
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. RESTAURANTS (10 Primary Outlets)
-- ------------------------------------------------------------------------------
INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'takeout',
  'Takeout',
  'টেকআউট',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Burgers', 'Fast Food', 'Wings']::text[],
  4.8,
  15200,
  '25–35 min',
  49,
  150,
  '1.4 km',
  '20% OFF',
  FALSE,
  TRUE,
  TRUE,
  TRUE,
  'Navana Tower, Road 11, Banani, Dhaka',
  '11:30 AM – 11:30 PM',
  'Dhaka’s premier burger brand pioneering gourmet beef and crispy chicken burgers with signature melted cheese and house sauces.',
  1,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'kacchi-bhai',
  'Kacchi Bhai',
  'কাচ্চি ভাই',
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Bangladeshi', 'Biryani', 'Kacchi', 'Mughlai']::text[],
  4.8,
  18400,
  '25–35 min',
  0,
  150,
  '2.1 km',
  'Free Delivery',
  TRUE,
  TRUE,
  TRUE,
  TRUE,
  'House 54, Road 11, Dhanmondi, Dhaka',
  '11:30 AM – 11:30 PM',
  'Famous for traditional Old Dhaka style Dum Kacchi Biryani made with succulent bone-in mutton, aromatic basmati rice, saffron, and slow-cooked potato.',
  2,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'sultans-dine',
  'Sultan''s Dine',
  'সুলতানস ডাইন',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Bangladeshi', 'Kacchi', 'Shahi Feast']::text[],
  4.9,
  22100,
  '30–40 min',
  60,
  250,
  '3.2 km',
  '৳100 OFF',
  FALSE,
  TRUE,
  TRUE,
  TRUE,
  'Green Akshay Plaza, Satmasjid Road, Dhanmondi, Dhaka',
  '12:00 PM – 11:00 PM',
  'The undisputed royal feast destination of Bangladesh. Famous for rich, melt-in-the-mouth mutton pieces and fragrant golden basmati.',
  3,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'chillox',
  'Chillox',
  'চিলক্স',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Burgers', 'Naga Burgers', 'Fast Food']::text[],
  4.7,
  16500,
  '20–30 min',
  49,
  150,
  '1.8 km',
  'Buy 1 Get 1',
  FALSE,
  TRUE,
  TRUE,
  TRUE,
  'Plot 12, Block D, Mirpur 2, Dhaka',
  '12:00 PM – 11:30 PM',
  'Famous for extreme Naga spice burgers, double chicken cheese bursts, loaded french fries, and youth burger vibes.',
  4,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'pizza-burg',
  'Pizza Burg',
  'পিজ্জা বার্গ',
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Pizza', 'Italian', 'Pasta', 'Fast Food']::text[],
  4.8,
  14200,
  '25–35 min',
  50,
  200,
  '2.5 km',
  '20% OFF',
  FALSE,
  TRUE,
  TRUE,
  TRUE,
  'Sector 3, Uttara & Mirpur 1, Dhaka',
  '12:00 PM – 11:00 PM',
  'The most popular homegrown pizza chain in Bangladesh offering thick-crust cheesy pizzas loaded with seasoned meats at student-friendly prices.',
  5,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'rahman-biryani',
  'Biryani House (Rahman Biryani)',
  'রহমান বিরিয়ানি হাউস',
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Biryani', 'Bangladeshi', 'Budget Friendly']::text[],
  4.8,
  9200,
  '20–30 min',
  40,
  120,
  '1.1 km',
  'Special Price ৳180',
  FALSE,
  FALSE,
  TRUE,
  TRUE,
  'Near City College, Dhanmondi, Dhaka',
  '11:00 AM – 10:30 PM',
  'Famous budget-friendly traditional chicken biryani with huge portions, juicy chicken leg, and sweet aloo.',
  6,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'tehari-ghar',
  'Tehari Ghar',
  'তেহারী ঘর',
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Bangladeshi', 'Tehari', 'Mustard Oil Beef']::text[],
  4.7,
  8400,
  '20–30 min',
  45,
  150,
  '1.9 km',
  '15% OFF',
  FALSE,
  FALSE,
  TRUE,
  TRUE,
  'Chankharpool & Mirpur 10, Dhaka',
  '11:00 AM – 11:00 PM',
  'Authentic mustard oil beef tehari slow cooked with fresh green chilies, baby potatoes, and tender meat chunks.',
  7,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'star-kabab',
  'Star Kabab & Restaurant',
  'স্টার কাবাব',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Kabab', 'BBQ', 'Naan', 'Bangladeshi']::text[],
  4.7,
  24300,
  '20–30 min',
  50,
  150,
  '2.0 km',
  '15% OFF Combos',
  FALSE,
  FALSE,
  TRUE,
  TRUE,
  'Road 2, Dhanmondi, Dhaka',
  '6:30 AM – 11:30 PM',
  'Dhaka’s heritage culinary landmark famous since 1970 for mouth-watering Seekh Kababs, Boti, Mutton Leg Roast, and fluffy Butter Naan.',
  8,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'mezban-bari',
  'Mezban Bari',
  'মেজবান বাড়ি',
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Bangladeshi', 'Chittagong Mezbeni', 'Beef Kala Bhuna']::text[],
  4.8,
  11400,
  '30–40 min',
  60,
  200,
  '3.4 km',
  '10% OFF Thali',
  FALSE,
  FALSE,
  TRUE,
  TRUE,
  'Plot 38, Road 27, Dhanmondi, Dhaka',
  '12:00 PM – 11:00 PM',
  'Authentic taste of Chittagong traditional Mezban feast. Prepared with hot mustard oil, crushed red chilies, white sesame, and fragrant spices.',
  9,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.restaurants (
  id, name, bengali_name, logo, cover_image, cuisine, rating, reviews_count,
  delivery_time, delivery_fee, minimum_order, distance, offer_text, free_delivery,
  is_featured, is_popular, is_open, address, opening_hours, about_text, display_order, is_published
) VALUES (
  'sweet-dreams',
  'Sweet Dreams Mishti & Bakery',
  'সুইট ড্রিমস মিষ্টি ও বেকারি',
  'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1200&auto=format&fit=crop&q=80',
  ARRAY['Desserts', 'Bangladeshi', 'Sweets', 'Bakery']::text[],
  4.8,
  7800,
  '20–30 min',
  40,
  100,
  '1.2 km',
  'Fresh Daily',
  FALSE,
  FALSE,
  TRUE,
  TRUE,
  'Central Road, Dhanmondi & Banani, Dhaka',
  '8:00 AM – 10:30 PM',
  'Authentic Bangladeshi sweets made from pure cow milk chhana, ghee, and cardamom.',
  10,
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  logo = EXCLUDED.logo,
  cover_image = EXCLUDED.cover_image,
  cuisine = EXCLUDED.cuisine,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  delivery_time = EXCLUDED.delivery_time,
  delivery_fee = EXCLUDED.delivery_fee,
  minimum_order = EXCLUDED.minimum_order,
  distance = EXCLUDED.distance,
  offer_text = EXCLUDED.offer_text,
  free_delivery = EXCLUDED.free_delivery,
  is_featured = EXCLUDED.is_featured,
  is_popular = EXCLUDED.is_popular,
  is_open = EXCLUDED.is_open,
  address = EXCLUDED.address,
  opening_hours = EXCLUDED.opening_hours,
  about_text = EXCLUDED.about_text,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 2. MENU CATEGORIES
-- ------------------------------------------------------------------------------
INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'takeout-popular',
  'takeout',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'takeout-chicken-burgers',
  'takeout',
  'Chicken Burgers',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'takeout-beef-burgers',
  'takeout',
  'Beef Burgers',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'takeout-sides-wings',
  'takeout',
  'Sides & Wings',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'takeout-drinks',
  'takeout',
  'Drinks',
  5
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'kacchi-bhai-popular',
  'kacchi-bhai',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'kacchi-bhai-biryani',
  'kacchi-bhai',
  'Biryani',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'kacchi-bhai-chicken-beef',
  'kacchi-bhai',
  'Chicken & Beef',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'kacchi-bhai-sides-salads',
  'kacchi-bhai',
  'Sides & Salads',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'kacchi-bhai-drinks-desserts',
  'kacchi-bhai',
  'Drinks & Desserts',
  5
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sultans-dine-popular',
  'sultans-dine',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sultans-dine-kacchi-platters',
  'sultans-dine',
  'Kacchi Platters',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sultans-dine-curries',
  'sultans-dine',
  'Curries',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sultans-dine-sides',
  'sultans-dine',
  'Sides',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sultans-dine-desserts',
  'sultans-dine',
  'Desserts',
  5
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'chillox-popular',
  'chillox',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'chillox-naga-series',
  'chillox',
  'Naga Series',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'chillox-beef-burgers',
  'chillox',
  'Beef Burgers',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'chillox-sides',
  'chillox',
  'Sides',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'chillox-milkshakes',
  'chillox',
  'Milkshakes',
  5
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'pizza-burg-popular',
  'pizza-burg',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'pizza-burg-pizzas-regular-large',
  'pizza-burg',
  'Pizzas (Regular & Large)',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'pizza-burg-appetizers',
  'pizza-burg',
  'Appetizers',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'pizza-burg-drinks',
  'pizza-burg',
  'Drinks',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'rahman-biryani-popular',
  'rahman-biryani',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'rahman-biryani-chicken-biryani',
  'rahman-biryani',
  'Chicken Biryani',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'rahman-biryani-khichuri',
  'rahman-biryani',
  'Khichuri',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'rahman-biryani-beverages',
  'rahman-biryani',
  'Beverages',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'tehari-ghar-popular',
  'tehari-ghar',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'tehari-ghar-beef-tehari',
  'tehari-ghar',
  'Beef Tehari',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'tehari-ghar-sides',
  'tehari-ghar',
  'Sides',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'tehari-ghar-drinks',
  'tehari-ghar',
  'Drinks',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'star-kabab-popular',
  'star-kabab',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'star-kabab-kababs-grills',
  'star-kabab',
  'Kababs & Grills',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'star-kabab-naan-roti',
  'star-kabab',
  'Naan & Roti',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'star-kabab-mains',
  'star-kabab',
  'Mains',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'star-kabab-dessert-falooda',
  'star-kabab',
  'Dessert & Falooda',
  5
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'mezban-bari-popular',
  'mezban-bari',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'mezban-bari-mezban-specials',
  'mezban-bari',
  'Mezban Specials',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'mezban-bari-daal-nola',
  'mezban-bari',
  'Daal & Nola',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'mezban-bari-rice-bread',
  'mezban-bari',
  'Rice & Bread',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'mezban-bari-drinks',
  'mezban-bari',
  'Drinks',
  5
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sweet-dreams-popular',
  'sweet-dreams',
  'Popular',
  1
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sweet-dreams-traditional-mishti',
  'sweet-dreams',
  'Traditional Mishti',
  2
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sweet-dreams-yogurt-doi',
  'sweet-dreams',
  'Yogurt & Doi',
  3
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

INSERT INTO public.menu_categories (
  id, restaurant_id, name, display_order
) VALUES (
  'sweet-dreams-snacks',
  'sweet-dreams',
  'Snacks',
  4
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 3. MENU ITEMS
-- ------------------------------------------------------------------------------
INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'to-chicken-burger',
  'takeout',
  'takeout-chicken-burgers',
  'Chicken Burgers',
  'Crispy Chicken Burger',
  'ক্রিস্পি চিকেন বার্গার',
  'Crispy chicken fillet, lettuce, melted cheddar cheese, and signature Takeout sauce in toasted brioche bun.',
  265,
  299,
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
  4.9,
  4200,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY['Signature Takeout Sauce', 'BBQ Smokey', 'Hot Garlic Mayo', 'Fiery Naga']::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'to-beef-cheese',
  'takeout',
  'takeout-beef-burgers',
  'Beef Burgers',
  'Classic Beef Cheese Delight',
  'ক্লাসিক বিফ চিজ ডিলাইট',
  'Prime beef patty grilled over flame, double cheddar cheese slice, caramelized onions, and house burger sauce.',
  310,
  350,
  'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80',
  4.85,
  0,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  2,
  ARRAY['House Mayo', 'BBQ', 'Spicy Garlic']::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'to-wings',
  'takeout',
  'takeout-sides-wings',
  'Sides & Wings',
  'Honey Mustard Wings (6 Pcs)',
  'হানি মাস্টার্ড উইংস',
  'Crispy deep-fried chicken wings glazed in sweet tangy honey mustard dressing.',
  220,
  NULL,
  'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&auto=format&fit=crop&q=80',
  4.7,
  0,
  FALSE,
  FALSE,
  FALSE,
  TRUE,
  3,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'kb-kacchi-regular',
  'kacchi-bhai',
  'kacchi-bhai-biryani',
  'Biryani',
  'Bashmati Mutton Kacchi (Regular)',
  'বাসমতী মাটন কাচ্চি (১:১)',
  'Tender bone-in marinated mutton, long-grain basmati rice cooked in slow dum, desi potato, and beresta.',
  330,
  360,
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
  4.9,
  9400,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'kb-beef-tehari',
  'kacchi-bhai',
  'kacchi-bhai-biryani',
  'Biryani',
  'Old Dhaka Mustard Beef Tehari',
  'সরিষার তেলে পুরান ঢাকার বিফ তেহারী',
  'Aromatic Chinigura rice cooked in pure cold-pressed mustard oil with tender diced beef chunks and green chilies.',
  240,
  NULL,
  'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80',
  4.75,
  0,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  2,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'kb-borhani',
  'kacchi-bhai',
  'kacchi-bhai-drinks-desserts',
  'Drinks & Desserts',
  'Nawab Special Borhani (250ml)',
  'নবাব স্পেশাল বোরহানি',
  'Traditional spiced yogurt digestive drink blended with fresh mint, coriander, roasted cumin, and black salt.',
  60,
  NULL,
  'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
  4.9,
  0,
  FALSE,
  FALSE,
  FALSE,
  TRUE,
  3,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'sd-kacchi-special',
  'sultans-dine',
  'sultans-dine-kacchi-platters',
  'Kacchi Platters',
  'Sultan Kacchi Platter with Roast',
  'সুলতান কাচ্চি ও রোস্ট স্পেশাল প্ল্যাটার',
  'Basmati mutton kacchi, tender chicken roast, aloo bukhara chutney, jali kebab, boiled egg, and Borhani cup.',
  490,
  550,
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
  4.95,
  7800,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'sd-morog-polao',
  'sultans-dine',
  'sultans-dine-kacchi-platters',
  'Kacchi Platters',
  'Traditional Shahi Morog Polao',
  'ঐতিহ্যবাহী শাহী মোরগ পোলাও',
  'Chinigura rice cooked in rich chicken stock and ghee, served with succulent golden fried chicken and boiled egg.',
  340,
  NULL,
  'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
  4.85,
  0,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  2,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'cx-naga-burger',
  'chillox',
  'chillox-naga-series',
  'Naga Series',
  'Smokey Naga Chicken Burger',
  'স্মোকি নাগা চিকেন বার্গার',
  'Crispy marinated chicken breast coated in fresh Sylhet naga chili glaze, lettuce, and cheese sauce.',
  240,
  280,
  'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=600&auto=format&fit=crop&q=80',
  4.8,
  3900,
  TRUE,
  TRUE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'pb-bbq-temptation',
  'pizza-burg',
  'pizza-burg-pizzas-regular-large',
  'Pizzas (Regular & Large)',
  'BBQ Temptation Pizza (10 inch)',
  'বারবিকিউ টেম্পটেশন পিজ্জা',
  'Shredded BBQ chicken, spicy beef sausage, mushrooms, black olives, onions, and double mozzarella.',
  380,
  420,
  'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=600&auto=format&fit=crop&q=80',
  4.9,
  5200,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'rb-chicken-biryani',
  'rahman-biryani',
  'rahman-biryani-chicken-biryani',
  'Chicken Biryani',
  'Special Chicken Biryani',
  'স্পেশাল চিকেন বিরিয়ানি',
  'Authentic Chinigura rice biryani served with a tender braised chicken leg piece, sweet aloo, and boiled egg.',
  180,
  200,
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
  4.85,
  3800,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'tg-mustard-tehari',
  'tehari-ghar',
  'tehari-ghar-beef-tehari',
  'Beef Tehari',
  'Shorshe Beef Tehari (Half/Full)',
  'সরিষার তেলে খাঁটি বিফ তেহারী',
  'Piping hot Chinigura rice cooked in aromatic cold-pressed mustard oil with baby beef cubes and spicy green chili.',
  220,
  NULL,
  'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80',
  4.8,
  2900,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'sk-beef-sheekh',
  'star-kabab',
  'star-kabab-kababs-grills',
  'Kababs & Grills',
  'Charcoal Beef Sheekh Kabab',
  'বিফ শিক কাবাব',
  'Minced lean beef blended with ginger, garlic, raw papaya, and Star signature garam masala, grilled over red-hot charcoal.',
  130,
  NULL,
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
  4.9,
  6100,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'sk-falooda',
  'star-kabab',
  'star-kabab-dessert-falooda',
  'Dessert & Falooda',
  'Star Special Royal Falooda',
  'স্টার স্পেশাল রয়েল ফালুদা',
  'Chilled vermicelli, sabja seeds, rose syrup, fresh fruits, and double scoops of rich ice cream.',
  160,
  NULL,
  'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&auto=format&fit=crop&q=80',
  4.85,
  0,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  2,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'mb-kala-bhuna',
  'mezban-bari',
  'mezban-bari-mezban-specials',
  'Mezban Specials',
  'Traditional Beef Kala Bhuna',
  'ঐতিহ্যবাহী গরুর কালা ভুনা',
  'Deep caramelized black-roasted beef slow-simmered until tender and coated in thick, intensely flavorful dry masala.',
  360,
  400,
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
  4.95,
  4500,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

INSERT INTO public.menu_items (
  id, restaurant_id, category_id, category, name, bengali_name, description,
  price, original_price, image, rating, reviews_count, is_popular, is_spicy,
  is_veg, is_available, display_order, sauces, is_published
) VALUES (
  'sw-rasmalai',
  'sweet-dreams',
  'sweet-dreams-traditional-mishti',
  'Traditional Mishti',
  'Shahi Malai Rasmalai (4 Pcs)',
  'শাহী মালাই রসমালাই',
  'Soft cottage cheese dumplings soaked in chilled thickened cardamom saffron milk cream.',
  240,
  NULL,
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80',
  4.9,
  2400,
  TRUE,
  FALSE,
  FALSE,
  TRUE,
  1,
  ARRAY[]::text[],
  TRUE
) ON CONFLICT (id) DO UPDATE SET
  restaurant_id = EXCLUDED.restaurant_id,
  category_id = EXCLUDED.category_id,
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  bengali_name = EXCLUDED.bengali_name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  image = EXCLUDED.image,
  rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count,
  is_popular = EXCLUDED.is_popular,
  is_spicy = EXCLUDED.is_spicy,
  is_veg = EXCLUDED.is_veg,
  is_available = EXCLUDED.is_available,
  display_order = EXCLUDED.display_order,
  sauces = EXCLUDED.sauces,
  is_published = EXCLUDED.is_published,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 4. MENU ITEM SIZES
-- ------------------------------------------------------------------------------
INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'to-chicken-burger-reg',
  'to-chicken-burger',
  'reg',
  'Regular Fillet',
  0,
  1
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'to-chicken-burger-large',
  'to-chicken-burger',
  'large',
  'Double Fillet Feast',
  110,
  2
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'to-beef-cheese-single',
  'to-beef-cheese',
  'single',
  'Single Patty',
  0,
  1
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'to-beef-cheese-double',
  'to-beef-cheese',
  'double',
  'Double Patty',
  120,
  2
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'kb-kacchi-regular-reg',
  'kb-kacchi-regular',
  'reg',
  'Regular (1:1 with 2 Mutton Pcs)',
  0,
  1
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'kb-kacchi-regular-special',
  'kb-kacchi-regular',
  'special',
  'Special (1:1 with 3 Mutton Pcs + Kebab)',
  120,
  2
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'cx-naga-burger-single',
  'cx-naga-burger',
  'single',
  'Single Patty',
  0,
  1
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'cx-naga-burger-double',
  'cx-naga-burger',
  'double',
  'Double Patty',
  90,
  2
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'pb-bbq-temptation-10inch',
  'pb-bbq-temptation',
  '10inch',
  '10 inch (Regular)',
  0,
  1
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_sizes (
  id, menu_item_id, size_id, name, extra_price, display_order
) VALUES (
  'pb-bbq-temptation-12inch',
  'pb-bbq-temptation',
  '12inch',
  '12 inch (Large)',
  190,
  2
) ON CONFLICT (id) DO UPDATE SET
  size_id = EXCLUDED.size_id,
  name = EXCLUDED.name,
  extra_price = EXCLUDED.extra_price,
  display_order = EXCLUDED.display_order;

-- ------------------------------------------------------------------------------
-- 5. MENU ITEM ADDONS
-- ------------------------------------------------------------------------------
INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'to-chicken-burger-cheese',
  'to-chicken-burger',
  'cheese',
  'Extra Cheddar Cheese',
  30,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'to-chicken-burger-extra-chicken',
  'to-chicken-burger',
  'extra-chicken',
  'Extra Crispy Fillet',
  80,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'to-chicken-burger-fries',
  'to-chicken-burger',
  'fries',
  'French Fries Side',
  60,
  3
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'to-chicken-burger-jalapeno',
  'to-chicken-burger',
  'jalapeno',
  'Spicy Jalapenos',
  25,
  4
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'to-beef-cheese-cheese',
  'to-beef-cheese',
  'cheese',
  'Extra Cheese',
  30,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'to-beef-cheese-fries',
  'to-beef-cheese',
  'fries',
  'Fries',
  60,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'kb-kacchi-regular-extra-potato',
  'kb-kacchi-regular',
  'extra-potato',
  'Extra Dum Aloor Dum',
  30,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'kb-kacchi-regular-extra-mutton',
  'kb-kacchi-regular',
  'extra-mutton',
  'Extra Tender Mutton Piece',
  140,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'kb-kacchi-regular-borhani-cup',
  'kb-kacchi-regular',
  'borhani-cup',
  'Clay Cup Borhani (250ml)',
  60,
  3
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'kb-kacchi-regular-boiled-egg',
  'kb-kacchi-regular',
  'boiled-egg',
  'Fried Boiled Egg',
  25,
  4
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'kb-beef-tehari-extra-egg',
  'kb-beef-tehari',
  'extra-egg',
  'Boiled Egg',
  25,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'kb-beef-tehari-tehari-beef',
  'kb-beef-tehari',
  'tehari-beef',
  'Extra Beef Chunks',
  90,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'sd-kacchi-special-sd-mutton',
  'sd-kacchi-special',
  'sd-mutton',
  'Extra Mutton (1 Pc)',
  150,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'sd-kacchi-special-sd-potato',
  'sd-kacchi-special',
  'sd-potato',
  'Extra Braised Potato',
  30,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'sd-kacchi-special-sd-borhani',
  'sd-kacchi-special',
  'sd-borhani',
  'Borhani 500ml',
  110,
  3
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'cx-naga-burger-cx-cheese',
  'cx-naga-burger',
  'cx-cheese',
  'Extra Cheddar',
  30,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'cx-naga-burger-cx-fries',
  'cx-naga-burger',
  'cx-fries',
  'Peri Peri Fries',
  70,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'pb-bbq-temptation-pb-extra-cheese',
  'pb-bbq-temptation',
  'pb-extra-cheese',
  'Extra Mozzarella Layer',
  70,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'pb-bbq-temptation-pb-dip',
  'pb-bbq-temptation',
  'pb-dip',
  'Garlic Mayo Dip',
  30,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'rb-chicken-biryani-egg',
  'rb-chicken-biryani',
  'egg',
  'Extra Egg',
  20,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'rb-chicken-biryani-borhani',
  'rb-chicken-biryani',
  'borhani',
  'Borhani Cup',
  40,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'sk-beef-sheekh-naan-butter',
  'sk-beef-sheekh',
  'naan-butter',
  'Hot Butter Naan',
  40,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'sk-beef-sheekh-mint-chutney',
  'sk-beef-sheekh',
  'mint-chutney',
  'Mint & Tamarind Chutney',
  15,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'mb-kala-bhuna-mb-polao',
  'mb-kala-bhuna',
  'mb-polao',
  'Fragrant White Polao',
  110,
  1
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

INSERT INTO public.menu_item_addons (
  id, menu_item_id, addon_id, name, price, display_order
) VALUES (
  'mb-kala-bhuna-mb-onion',
  'mb-kala-bhuna',
  'mb-onion',
  'Extra Beresta',
  25,
  2
) ON CONFLICT (id) DO UPDATE SET
  addon_id = EXCLUDED.addon_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  display_order = EXCLUDED.display_order;

