-- ==============================================================================
-- KHABAR — Phase 2 Authentication, User Profiles, Roles & Staff Schema
-- Migration: 20261130000003_create_auth_and_roles_schema.sql
-- Description: Creates profiles, user_roles, and restaurant_staff tables.
--              Implements RLS policies for self-service profiles, trusted role
--              provisioning, and restaurant-scoped catalog write authorization.
-- ==============================================================================

-- 1. User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. User Roles Table
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'CUSTOMER', 'RESTAURANT', 'RIDER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role)
);

-- 3. Restaurant Staff Memberships Table
CREATE TABLE IF NOT EXISTS public.restaurant_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'KITCHEN_LEAD' CHECK (role IN ('KITCHEN_LEAD', 'STAFF', 'MANAGER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT restaurant_staff_user_id_restaurant_id_key UNIQUE (user_id, restaurant_id)
);

-- Create indexes for fast permission checks
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);
CREATE INDEX IF NOT EXISTS idx_restaurant_staff_user_id ON public.restaurant_staff(user_id);
CREATE INDEX IF NOT EXISTS idx_restaurant_staff_rest_id ON public.restaurant_staff(restaurant_id);

-- 4. Security Definer Helper Functions (bypass RLS recursion during authorization)
CREATE OR REPLACE FUNCTION public.is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id AND role = 'ADMIN'
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_restaurant(target_restaurant_id TEXT, check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    public.is_admin(check_user_id)
    OR EXISTS (
      SELECT 1 FROM public.restaurant_staff
      WHERE user_id = check_user_id AND restaurant_id = target_restaurant_id
    )
  );
$$;

-- 5. Trigger for New User Signup (auto-creates profile and default CUSTOMER role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(COALESCE(NEW.email, 'User'), '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone', NEW.phone, '')
  )
  ON CONFLICT (id) DO UPDATE
  SET name = COALESCE(EXCLUDED.name, public.profiles.name),
      phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
      updated_at = timezone('utc'::text, now());

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'CUSTOMER')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 6. Trigger for Profile updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_profile_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_profile_updated_at();

-- 7. Enable RLS on Profiles, Roles, and Staff Tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_staff ENABLE ROW LEVEL SECURITY;

-- 8. Drop existing policies to ensure clean idempotency
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

DROP POLICY IF EXISTS "Users can read own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;

DROP POLICY IF EXISTS "Users can view own staff memberships" ON public.restaurant_staff;
DROP POLICY IF EXISTS "Admins can manage all restaurant staff" ON public.restaurant_staff;

-- 9. Row Level Security Policies for PROFILES
-- Allowed self-service: read own profile, update own name/phone
CREATE POLICY "Users can read own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- 10. Row Level Security Policies for USER_ROLES
-- Read: user reads their own roles, admins read all
CREATE POLICY "Users can read own roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- Mutations: Only admin can insert, update, or delete roles
CREATE POLICY "Admins can manage all roles"
  ON public.user_roles
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 11. Row Level Security Policies for RESTAURANT_STAFF
-- Read: user reads their own restaurant assignments, admins read all
CREATE POLICY "Users can view own staff memberships"
  ON public.restaurant_staff
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- Mutations: Only admin can assign or revoke staff memberships
CREATE POLICY "Admins can manage all restaurant staff"
  ON public.restaurant_staff
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 12. CATALOG WRITE ROW LEVEL SECURITY POLICIES
-- Drop any previous write policies to ensure clean setup
DROP POLICY IF EXISTS "Authorized managers can update restaurant" ON public.restaurants;
DROP POLICY IF EXISTS "Authorized managers can update menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Authorized managers can insert menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Authorized managers can delete menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Authorized managers can update categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Authorized managers can insert categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Authorized managers can delete categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Authorized managers can update sizes" ON public.menu_item_sizes;
DROP POLICY IF EXISTS "Authorized managers can insert sizes" ON public.menu_item_sizes;
DROP POLICY IF EXISTS "Authorized managers can delete sizes" ON public.menu_item_sizes;
DROP POLICY IF EXISTS "Authorized managers can update addons" ON public.menu_item_addons;
DROP POLICY IF EXISTS "Authorized managers can insert addons" ON public.menu_item_addons;
DROP POLICY IF EXISTS "Authorized managers can delete addons" ON public.menu_item_addons;

-- Restaurants table writes
CREATE POLICY "Authorized managers can update restaurant"
  ON public.restaurants
  FOR UPDATE
  TO authenticated
  USING (public.can_manage_restaurant(id))
  WITH CHECK (public.can_manage_restaurant(id));

-- Menu items table writes
CREATE POLICY "Authorized managers can update menu items"
  ON public.menu_items
  FOR UPDATE
  TO authenticated
  USING (public.can_manage_restaurant(restaurant_id))
  WITH CHECK (public.can_manage_restaurant(restaurant_id));

CREATE POLICY "Authorized managers can insert menu items"
  ON public.menu_items
  FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_restaurant(restaurant_id));

CREATE POLICY "Authorized managers can delete menu items"
  ON public.menu_items
  FOR DELETE
  TO authenticated
  USING (public.can_manage_restaurant(restaurant_id));

-- Menu categories table writes
CREATE POLICY "Authorized managers can update categories"
  ON public.menu_categories
  FOR UPDATE
  TO authenticated
  USING (public.can_manage_restaurant(restaurant_id))
  WITH CHECK (public.can_manage_restaurant(restaurant_id));

CREATE POLICY "Authorized managers can insert categories"
  ON public.menu_categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_restaurant(restaurant_id));

CREATE POLICY "Authorized managers can delete categories"
  ON public.menu_categories
  FOR DELETE
  TO authenticated
  USING (public.can_manage_restaurant(restaurant_id));

-- Menu item sizes table writes
CREATE POLICY "Authorized managers can update sizes"
  ON public.menu_item_sizes
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_sizes.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_sizes.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  );

CREATE POLICY "Authorized managers can insert sizes"
  ON public.menu_item_sizes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_sizes.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  );

CREATE POLICY "Authorized managers can delete sizes"
  ON public.menu_item_sizes
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_sizes.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  );

-- Menu item addons table writes
CREATE POLICY "Authorized managers can update addons"
  ON public.menu_item_addons
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_addons.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_addons.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  );

CREATE POLICY "Authorized managers can insert addons"
  ON public.menu_item_addons
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_addons.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  );

CREATE POLICY "Authorized managers can delete addons"
  ON public.menu_item_addons
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.menu_items mi
      WHERE mi.id = menu_item_addons.menu_item_id
        AND public.can_manage_restaurant(mi.restaurant_id)
    )
  );

-- 13. Grants for Authenticated and Anon Roles
-- Profiles, user_roles, restaurant_staff
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT UPDATE (name, phone, updated_at), INSERT ON public.profiles TO authenticated;

GRANT SELECT ON public.user_roles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;

GRANT SELECT ON public.restaurant_staff TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.restaurant_staff TO authenticated;

-- Catalog mutations for authenticated users (enforced by RLS)
GRANT UPDATE, INSERT, DELETE ON public.restaurants TO authenticated;
GRANT UPDATE, INSERT, DELETE ON public.menu_items TO authenticated;
GRANT UPDATE, INSERT, DELETE ON public.menu_categories TO authenticated;
GRANT UPDATE, INSERT, DELETE ON public.menu_item_sizes TO authenticated;
GRANT UPDATE, INSERT, DELETE ON public.menu_item_addons TO authenticated;
