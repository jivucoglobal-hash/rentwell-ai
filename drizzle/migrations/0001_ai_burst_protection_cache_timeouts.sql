CREATE TABLE public.ai_burst (
  visitor_key text NOT NULL,
  minute timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (visitor_key, minute)
);
GRANT ALL ON public.ai_burst TO service_role;
ALTER TABLE public.ai_burst ENABLE ROW LEVEL SECURITY;
CREATE INDEX ai_burst_minute_idx ON public.ai_burst (minute);

CREATE TABLE public.ai_search_cache (
  query_hash text PRIMARY KEY,
  requirements jsonb NOT NULL,
  is_housing_request boolean NOT NULL,
  facts text,
  summary text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_search_cache TO service_role;
ALTER TABLE public.ai_search_cache ENABLE ROW LEVEL SECURITY;
CREATE INDEX ai_search_cache_created_at_idx ON public.ai_search_cache (created_at);

INSERT INTO public.app_settings (key, value) VALUES
  ('ai_read_timeout_ms', 10000),
  ('ai_explain_timeout_ms', 8000),
  ('ai_burst_limit_per_minute', 30),
  ('ai_cache_minutes', 30)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.consume_ai_request(p_visitor_key text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_day date := (now() AT TIME ZONE 'Africa/Lagos')::date;
  v_minute timestamptz := date_trunc('minute', now());
  v_visitor_limit integer;
  v_platform_limit integer;
  v_burst_limit integer;
  v_visitor_count integer;
  v_platform_count integer;
  v_burst_count integer;
BEGIN
  SELECT value INTO v_visitor_limit FROM app_settings WHERE key = 'ai_daily_limit_per_visitor';
  SELECT value INTO v_platform_limit FROM app_settings WHERE key = 'ai_daily_limit_platform';
  SELECT value INTO v_burst_limit FROM app_settings WHERE key = 'ai_burst_limit_per_minute';
  PERFORM pg_advisory_xact_lock(hashtext('ai_usage:' || v_day::text));
  SELECT COALESCE(SUM(request_count), 0) INTO v_platform_count FROM ai_usage WHERE day = v_day;
  IF v_platform_count >= COALESCE(v_platform_limit, 500) THEN RETURN 'platform_limit'; END IF;
  SELECT COALESCE(request_count, 0) INTO v_visitor_count FROM ai_usage WHERE day = v_day AND visitor_key = p_visitor_key;
  IF COALESCE(v_visitor_count, 0) >= COALESCE(v_visitor_limit, 100) THEN RETURN 'visitor_limit'; END IF;
  SELECT COALESCE(request_count, 0) INTO v_burst_count FROM ai_burst WHERE visitor_key = p_visitor_key AND minute = v_minute;
  IF COALESCE(v_burst_count, 0) >= COALESCE(v_burst_limit, 30) THEN RETURN 'burst_limit'; END IF;
  INSERT INTO ai_usage (day, visitor_key, request_count) VALUES (v_day, p_visitor_key, 1)
  ON CONFLICT (day, visitor_key) DO UPDATE SET request_count = ai_usage.request_count + 1;
  INSERT INTO ai_burst (visitor_key, minute, request_count) VALUES (p_visitor_key, v_minute, 1)
  ON CONFLICT (visitor_key, minute) DO UPDATE SET request_count = ai_burst.request_count + 1;
  DELETE FROM ai_burst WHERE minute < now() - interval '1 hour';
  DELETE FROM ai_search_cache WHERE created_at < now() - interval '1 day';
  RETURN 'ok';
END;
$function$;