-- ==============================================================================
-- KHABAR — Point 7: Limited MODERATOR Role & Authorized Role Management
-- Migration: 20261205000001_add_moderator_role.sql
-- Description:
--   1. Extends public.user_roles role check constraint to include 'MODERATOR'.
--   2. Adds public.is_moderator() helper function.
--   3. Creates public.role_audit_logs and trigger to record who granted/revoked
--      MODERATOR (and other roles) and when.
--   4. Adds narrowly scoped ADMIN-only RPCs (admin_grant_moderator,
--      admin_revoke_moderator, admin_list_moderators, admin_list_role_audit_logs)
--      enforced on the database side via public.is_admin().
--   Note: Public signup trigger (handle_new_user) remains CUSTOMER-only.
--         Catalog writes, profiles, and orders remain protected by existing RLS.
-- ==============================================================================

-- 1. Extend user_roles.role CHECK constraint to allow 'MODERATOR'
DO $$
DECLARE
  v_constraint_name TEXT;
BEGIN
  SELECT conname
  INTO v_constraint_name
  FROM pg_constraint
  WHERE conrelid = 'public.user_roles'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%role%';

  IF v_constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.user_roles DROP CONSTRAINT %I', v_constraint_name);
  END IF;
END $$;

ALTER TABLE public.user_roles
  ADD CONSTRAINT user_roles_role_check
  CHECK (role IN ('ADMIN', 'CUSTOMER', 'RESTAURANT', 'RIDER', 'MODERATOR'));

-- 2. Security Definer Helper for Moderator Access
CREATE OR REPLACE FUNCTION public.is_moderator(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id
      AND role IN ('MODERATOR', 'ADMIN')
  );
$$;

-- 3. Role Grant / Revoke Audit Table
CREATE TABLE IF NOT EXISTS public.role_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'CUSTOMER', 'RESTAURANT', 'RIDER', 'MODERATOR')),
  action TEXT NOT NULL CHECK (action IN ('GRANT', 'REVOKE')),
  acted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  acted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_role_audit_logs_target ON public.role_audit_logs(target_user_id);
CREATE INDEX IF NOT EXISTS idx_role_audit_logs_acted_at ON public.role_audit_logs(acted_at DESC);

ALTER TABLE public.role_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read role audit logs" ON public.role_audit_logs;
CREATE POLICY "Admins can read role audit logs"
  ON public.role_audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Trigger to automatically log role grants and revocations
CREATE OR REPLACE FUNCTION public.log_user_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.role_audit_logs (target_user_id, role, action, acted_by, acted_at)
    VALUES (NEW.user_id, NEW.role, 'GRANT', auth.uid(), timezone('utc'::text, now()));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.role_audit_logs (target_user_id, role, action, acted_by, acted_at)
    VALUES (OLD.user_id, OLD.role, 'REVOKE', auth.uid(), timezone('utc'::text, now()));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_log_user_role_change ON public.user_roles;
CREATE TRIGGER trg_log_user_role_change
  AFTER INSERT OR DELETE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.log_user_role_change();

-- 4. Narrowly Scoped ADMIN-Only Moderator Management RPCs
CREATE OR REPLACE FUNCTION public.admin_grant_moderator(target_email TEXT)
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  name TEXT,
  role TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_target_id UUID;
  v_email TEXT;
  v_name TEXT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: only ADMIN users may grant MODERATOR access'
      USING ERRCODE = '42501';
  END IF;

  SELECT u.id, u.email, COALESCE(p.name, u.raw_user_meta_data->>'name', split_part(u.email, '@', 1))
  INTO v_target_id, v_email, v_name
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  WHERE lower(u.email) = lower(trim(target_email))
  LIMIT 1;

  IF v_target_id IS NULL THEN
    RAISE EXCEPTION 'No user account found for email %', target_email
      USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_target_id, 'MODERATOR')
  ON CONFLICT ON CONSTRAINT user_roles_user_id_role_key DO NOTHING;

  RETURN QUERY SELECT v_target_id, v_email, v_name, 'MODERATOR'::TEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_revoke_moderator(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: only ADMIN users may revoke MODERATOR access'
      USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = target_user_id
    AND role = 'MODERATOR';

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted > 0;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_moderators()
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  name TEXT,
  granted_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: only ADMIN users may list moderators'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    ur.user_id,
    u.email::TEXT,
    COALESCE(p.name, u.raw_user_meta_data->>'name', split_part(u.email, '@', 1))::TEXT AS name,
    ur.created_at AS granted_at
  FROM public.user_roles ur
  JOIN auth.users u ON u.id = ur.user_id
  LEFT JOIN public.profiles p ON p.id = ur.user_id
  WHERE ur.role = 'MODERATOR'
  ORDER BY ur.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_role_audit_logs()
RETURNS TABLE (
  id UUID,
  target_user_id UUID,
  target_email TEXT,
  role TEXT,
  action TEXT,
  acted_by UUID,
  actor_email TEXT,
  acted_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: only ADMIN users may view role audit logs'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    l.id,
    l.target_user_id,
    tu.email::TEXT AS target_email,
    l.role,
    l.action,
    l.acted_by,
    au.email::TEXT AS actor_email,
    l.acted_at
  FROM public.role_audit_logs l
  LEFT JOIN auth.users tu ON tu.id = l.target_user_id
  LEFT JOIN auth.users au ON au.id = l.acted_by
  ORDER BY l.acted_at DESC
  LIMIT 25;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_grant_moderator(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_revoke_moderator(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_moderators() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_role_audit_logs() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.admin_grant_moderator(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revoke_moderator(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_moderators() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_role_audit_logs() TO authenticated;
