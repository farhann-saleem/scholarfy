-- Admin-facing RPCs for listing accounts and granting/revoking admin access
-- without requiring direct SQL access to auth or role tables from the client.

CREATE OR REPLACE FUNCTION public.list_admin_access_users()
RETURNS TABLE (
  user_id UUID,
  display_name TEXT,
  email TEXT,
  created_at TIMESTAMPTZ,
  is_admin BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can view admin access';
  END IF;

  RETURN QUERY
  SELECT
    p.id AS user_id,
    p.display_name,
    u.email::TEXT AS email,
    p.created_at,
    EXISTS (
      SELECT 1
      FROM public.user_roles ur
      WHERE ur.user_id = p.id
        AND ur.role = 'admin'
    ) AS is_admin
  FROM public.profiles p
  LEFT JOIN auth.users u ON u.id = p.id
  ORDER BY
    EXISTS (
      SELECT 1
      FROM public.user_roles ur
      WHERE ur.user_id = p.id
        AND ur.role = 'admin'
    ) DESC,
    p.created_at ASC;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_admin_access(_target_user_id UUID, _grant_admin BOOLEAN)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  acting_user_id UUID := auth.uid();
  remaining_admins INTEGER;
BEGIN
  IF acting_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT public.has_role(acting_user_id, 'admin') THEN
    RAISE EXCEPTION 'Only admins can manage admin access';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = _target_user_id) THEN
    RAISE EXCEPTION 'Target user does not exist';
  END IF;

  IF _grant_admin THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_target_user_id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;

    RETURN TRUE;
  END IF;

  SELECT COUNT(*) INTO remaining_admins
  FROM public.user_roles
  WHERE role = 'admin'
    AND user_id <> _target_user_id;

  IF remaining_admins = 0 THEN
    RAISE EXCEPTION 'Cannot remove the last admin';
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = _target_user_id
    AND role = 'admin';

  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.list_admin_access_users() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_admin_access_users() TO authenticated;

REVOKE ALL ON FUNCTION public.set_admin_access(UUID, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_admin_access(UUID, BOOLEAN) TO authenticated;
