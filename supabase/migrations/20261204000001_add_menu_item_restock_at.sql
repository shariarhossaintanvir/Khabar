-- ==============================================================================
-- KHABAR — Point 4 Live Restock Estimates for Sold-Out Dishes
-- Migration: 20261204000001_add_menu_item_restock_at.sql
-- Description: Adds nullable UTC timestamp column `restock_at` to `public.menu_items`.
--              Existing RLS policies on `menu_items` enforce restaurant-scoped
--              updates via `public.can_manage_restaurant(restaurant_id)`.
-- ==============================================================================

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS restock_at TIMESTAMPTZ NULL;

CREATE INDEX IF NOT EXISTS idx_menu_items_restock_at
  ON public.menu_items(restock_at)
  WHERE restock_at IS NOT NULL;
