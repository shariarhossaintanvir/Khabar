import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabaseUrl: string = typeof rawUrl === 'string' ? rawUrl.trim() : '';
export const supabasePublishableKey: string = typeof rawKey === 'string' ? rawKey.trim() : '';

/**
 * Returns true if both Supabase URL and Publishable Key are provided
 * and are not placeholder values.
 */
export const isSupabaseConfigured = (): boolean => {
  if (!supabaseUrl || !supabasePublishableKey) return false;
  if (
    supabaseUrl.includes('your-project-id') ||
    supabasePublishableKey.includes('your_key_here') ||
    supabasePublishableKey === 'placeholder'
  ) {
    return false;
  }
  return true;
};

/**
 * Global Supabase Client instance for public catalog queries.
 * Null if unconfigured.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
  : null;
