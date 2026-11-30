-- ==============================================================================
-- KHABAR — Phase 1 Catalog Security & Row Level Security (RLS) Policies
-- Migration: 20261130000002_enable_catalog_rls.sql
-- Description: Enables RLS on all catalog tables, granting public reads ONLY
--              for published catalog rows and their eligible children.
--              Disallows any public/anon INSERT, UPDATE, or DELETE mutations.
--              Mutations are restricted to Supabase Dashboard (service_role).
-- ==============================================================================

-- 1. Enable Row Level Security on all 5 catalog tables
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_addons ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies if any to guarantee idempotency
DROP POLICY IF EXISTS "Public can view published restaurants" ON public.restaurants;
DROP POLICY IF EXISTS "Public can view categories of published restaurants" ON public.menu_categories;
DROP POLICY IF EXISTS "Public can view published menu items of published restaurants" ON public.menu_items;
DROP POLICY IF EXISTS "Public can view sizes of published items and restaurants" ON public.menu_item_sizes;
DROP POLICY IF EXISTS "Public can view addons of published items and restaurants" ON public.menu_item_addons;

-- 3. Policy: Allow public reads for published restaurants only
CREATE POLICY "Public can view published restaurants"
  ON public.restaurants
  FOR SELECT
  TO public
  USING (is_published = TRUE);

-- 4. Policy: Allow public reads for categories of published restaurants
CREATE POLICY "Public can view categories of published restaurants"
  ON public.menu_categories
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = menu_categories.restaurant_id
        AND r.is_published = TRUE
    )
  );

-- 5. Policy: Allow public reads for published menu items of published restaurants
CREATE POLICY "Public can view published menu items of published restaurants"
  ON public.menu_items
  FOR SELECT
  TO public
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = menu_items.restaurant_id
        AND r.is_published = TRUE
    )
  );

-- 6. Policy: Allow public reads for sizes of published items & restaurants
CREATE POLICY "Public can view sizes of published items and restaurants"
  ON public.menu_item_sizes
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      JOIN public.restaurants r ON r.id = mi.restaurant_id
      WHERE mi.id = menu_item_sizes.menu_item_id
        AND mi.is_published = TRUE
        AND r.is_published = TRUE
    )
  );

-- 7. Policy: Allow public reads for addons of published items & restaurants
CREATE POLICY "Public can view addons of published items and restaurants"
  ON public.menu_item_addons
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      JOIN public.restaurants r ON r.id = mi.restaurant_id
      WHERE mi.id = menu_item_addons.menu_item_id
        AND mi.is_published = TRUE
        AND r.is_published = TRUE
    )
  );

-- 8. Table-level SELECT permissions for anon and authenticated API roles
-- (PostgreSQL requires table-level privilege before evaluating Row Level Security policies)
GRANT SELECT ON public.restaurants TO anon, authenticated;
GRANT SELECT ON public.menu_categories TO anon, authenticated;
GRANT SELECT ON public.menu_items TO anon, authenticated;
GRANT SELECT ON public.menu_item_sizes TO anon, authenticated;
GRANT SELECT ON public.menu_item_addons TO anon, authenticated;

-- ==============================================================================
-- NOTE ON MUTATIONS (INSERT / UPDATE / DELETE):
-- By default in PostgreSQL / Supabase, when RLS is ENABLED and no INSERT/UPDATE/DELETE
-- policies are defined for 'public' or 'anon' roles, all client-side write attempts
-- are automatically DENIED by the database security engine.
-- Authorized catalog updates are made via the Supabase Dashboard, which connects
-- using the superuser / service_role permissions that bypass RLS.
-- ==============================================================================
