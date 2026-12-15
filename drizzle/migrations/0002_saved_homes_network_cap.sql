ALTER TABLE public.saved_properties ADD COLUMN network_key text;
CREATE INDEX saved_properties_network_key_idx ON public.saved_properties (network_key);

CREATE OR REPLACE FUNCTION public.save_property(p_visitor_id uuid, p_property_code text, p_network_key text)
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_visitor_limit integer;
  v_network_limit integer;
  v_count integer;
BEGIN
  IF p_network_key IS NULL OR length(p_network_key) = 0 THEN
    RAISE EXCEPTION 'network key is required';
  END IF;

  -- One save at a time per network, so simultaneous requests cannot slip past the caps.
  PERFORM pg_advisory_xact_lock(hashtext('saved:' || p_network_key));

  IF EXISTS (
    SELECT 1 FROM public.saved_properties
    WHERE visitor_id = p_visitor_id AND property_code = p_property_code
  ) THEN
    RETURN 'ok';
  END IF;

  SELECT COALESCE((SELECT value FROM public.app_settings WHERE key = 'saved_limit_per_visitor'), 50)
    INTO v_visitor_limit;
  SELECT COALESCE((SELECT value FROM public.app_settings WHERE key = 'saved_limit_per_network'), 500)
    INTO v_network_limit;

  SELECT count(*) INTO v_count FROM public.saved_properties WHERE visitor_id = p_visitor_id;
  IF v_count >= v_visitor_limit THEN
    RETURN 'visitor_limit';
  END IF;

  SELECT count(*) INTO v_count FROM public.saved_properties WHERE network_key = p_network_key;
  IF v_count >= v_network_limit THEN
    RETURN 'network_limit';
  END IF;

  INSERT INTO public.saved_properties (visitor_id, property_code, network_key)
  VALUES (p_visitor_id, p_property_code, p_network_key);
  RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.save_property(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_property(uuid, text, text) TO service_role;