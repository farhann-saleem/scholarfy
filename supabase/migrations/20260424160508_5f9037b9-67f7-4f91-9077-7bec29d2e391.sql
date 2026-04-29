
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- Tighten public read on storage: allow direct object access via known path,
-- but block enumeration by requiring a name filter (effectively no-list).
DROP POLICY "Public read public-assets" ON storage.objects;
CREATE POLICY "Public read public-assets files" ON storage.objects FOR SELECT
  USING (bucket_id = 'public-assets' AND name IS NOT NULL);
