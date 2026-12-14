CREATE TABLE public.neighbourhoods (
  slug text PRIMARY KEY,
  name text NOT NULL UNIQUE,
  demo_summary text NOT NULL,
  is_demo boolean NOT NULL DEFAULT true
);

CREATE TABLE public.properties (
  code text PRIMARY KEY,
  title text NOT NULL,
  area text NOT NULL REFERENCES public.neighbourhoods(name),
  property_type text NOT NULL CHECK (property_type IN ('single_room','self_contained','one_bedroom','two_bedroom','three_bedroom')),
  bedrooms integer NOT NULL DEFAULT 1,
  annual_rent integer NOT NULL CHECK (annual_rent > 0),
  agency_fee integer NOT NULL DEFAULT 0 CHECK (agency_fee >= 0),
  legal_fee integer NOT NULL DEFAULT 0 CHECK (legal_fee >= 0),
  caution_deposit integer NOT NULL DEFAULT 0 CHECK (caution_deposit >= 0),
  other_charges jsonb NOT NULL DEFAULT '[]'::jsonb,
  amenities text[] NOT NULL DEFAULT '{}',
  transport_access text NOT NULL CHECK (transport_access IN ('easy','moderate','limited')),
  near_university boolean NOT NULL DEFAULT false,
  demo_status text NOT NULL CHECK (demo_status IN ('documents_reviewed','awaiting_review','not_reviewed')),
  risk_flags text[] NOT NULL DEFAULT '{}',
  is_available boolean NOT NULL DEFAULT true,
  image_keys text[] NOT NULL DEFAULT '{}',
  description text NOT NULL,
  is_demo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX properties_area_idx ON public.properties (area);
CREATE INDEX properties_type_rent_idx ON public.properties (property_type, annual_rent);

GRANT SELECT ON public.neighbourhoods, public.properties TO anon, authenticated;
GRANT ALL ON public.neighbourhoods, public.properties TO service_role;
ALTER TABLE public.neighbourhoods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read demo neighbourhoods" ON public.neighbourhoods FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read demo properties" ON public.properties FOR SELECT TO anon, authenticated USING (true);

-- Server-only tables: no policies and no anon/authenticated grants, so only the server can reach them.
CREATE TABLE public.app_settings (
  key text PRIMARY KEY,
  value integer NOT NULL
);
CREATE TABLE public.ai_usage (
  day date NOT NULL,
  visitor_key text NOT NULL,
  request_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, visitor_key)
);
CREATE TABLE public.saved_properties (
  visitor_id uuid NOT NULL,
  property_code text NOT NULL REFERENCES public.properties(code) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (visitor_id, property_code)
);
CREATE INDEX saved_properties_property_code_idx ON public.saved_properties (property_code);
GRANT ALL ON public.app_settings, public.ai_usage, public.saved_properties TO service_role;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;

INSERT INTO public.app_settings (key, value) VALUES ('ai_daily_limit_per_visitor', 20), ('ai_daily_limit_platform', 500);

-- Counts one AI request if both daily limits allow it. Returns 'ok', 'visitor_limit' or 'platform_limit'.
CREATE FUNCTION public.consume_ai_request(p_visitor_key text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_day date := (now() AT TIME ZONE 'Africa/Lagos')::date;
  v_visitor_limit integer;
  v_platform_limit integer;
  v_visitor_count integer;
  v_platform_count integer;
BEGIN
  SELECT value INTO v_visitor_limit FROM app_settings WHERE key = 'ai_daily_limit_per_visitor';
  SELECT value INTO v_platform_limit FROM app_settings WHERE key = 'ai_daily_limit_platform';
  PERFORM pg_advisory_xact_lock(hashtext('ai_usage:' || v_day::text));
  SELECT COALESCE(SUM(request_count), 0) INTO v_platform_count FROM ai_usage WHERE day = v_day;
  IF v_platform_count >= COALESCE(v_platform_limit, 500) THEN RETURN 'platform_limit'; END IF;
  SELECT COALESCE(request_count, 0) INTO v_visitor_count FROM ai_usage WHERE day = v_day AND visitor_key = p_visitor_key;
  IF COALESCE(v_visitor_count, 0) >= COALESCE(v_visitor_limit, 20) THEN RETURN 'visitor_limit'; END IF;
  INSERT INTO ai_usage (day, visitor_key, request_count) VALUES (v_day, p_visitor_key, 1)
  ON CONFLICT (day, visitor_key) DO UPDATE SET request_count = ai_usage.request_count + 1;
  RETURN 'ok';
END;
$$;
REVOKE EXECUTE ON FUNCTION public.consume_ai_request(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_request(text) TO service_role;

INSERT INTO public.neighbourhoods (slug,name,demo_summary) VALUES
('university-of-calabar-surroundings','University of Calabar surroundings','Demonstration profile: listings here are mostly rooms and self-contained units aimed at students and university staff, with short trips to campus.'),
('marian','Marian','Demonstration profile: a mix of self-contained units and family flats in gated compounds, at mid-to-upper rents within this demonstration set.'),
('state-housing','State Housing','Demonstration profile: estate-style flats and bungalows with parking; listings here usually carry estate dues.'),
('calabar-south','Calabar South','Demonstration profile: the lowest rents in this demonstration set, with simpler finishes and more shared facilities.'),
('eight-miles','Eight Miles','Demonstration profile: newer, larger homes at lower rents; the trade-off in these demonstration records is a longer trip into town.'),
('parliamentary-extension','Parliamentary Extension','Demonstration profile: serviced apartments and premium homes with the highest rents and service charges in this demonstration set.');

INSERT INTO public.properties (code,title,area,property_type,bedrooms,annual_rent,agency_fee,legal_fee,caution_deposit,other_charges,amenities,transport_access,near_university,demo_status,risk_flags,is_available,image_keys,description) VALUES
('RW-DEMO-001','Tiled self-contained near campus gate','University of Calabar surroundings','self_contained',1,300000,30000,30000,20000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','prepaid_meter','fenced_compound']::text[],'easy',true,'documents_reviewed',ARRAY[]::text[],true,ARRAY['selfcon_exterior','selfcon_interior']::text[],'A compact self-contained room with its own bathroom and kitchenette in a fenced compound. Suited to a student or single tenant who wants a short trip to campus.'),
('RW-DEMO-002','Budget single room in shared compound','University of Calabar surroundings','single_room',1,120000,12000,12000,10000,'[]'::jsonb,ARRAY['borehole_water','fenced_compound']::text[],'easy',true,'documents_reviewed',ARRAY[]::text[],true,ARRAY['single_room','compound']::text[],'A single room in a shared compound with shared bathroom and kitchen. The lowest-cost option in this demonstration area.'),
('RW-DEMO-003','Modern self-contained with wardrobe','University of Calabar surroundings','self_contained',1,350000,35000,35000,30000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','wardrobe','prepaid_meter','borehole_water','security_gate','fenced_compound']::text[],'easy',true,'documents_reviewed',ARRAY[]::text[],true,ARRAY['selfcon_interior','selfcon_exterior']::text[],'A newer self-contained unit with fitted wardrobe, tiled floors and a gated compound.'),
('RW-DEMO-004','One-bedroom flat for postgraduate or staff','University of Calabar surroundings','one_bedroom',1,480000,48000,48000,40000,'[{"label": "Annual service charge", "amount": 20000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','fenced_compound','pop_ceiling']::text[],'easy',true,'awaiting_review',ARRAY[]::text[],true,ARRAY['onebed_living','kitchen']::text[],'A one-bedroom flat with separate living room and kitchen, with space for one car.'),
('RW-DEMO-005','Self-contained offered far below area range','University of Calabar surroundings','self_contained',1,150000,15000,15000,10000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter']::text[],'easy',true,'not_reviewed',ARRAY['price_far_below_area','payment_before_inspection','no_ownership_documents']::text[],true,ARRAY['selfcon_exterior']::text[],'Demonstration risk example: this record is priced far below similar demonstration listings in the area and the fictional lister asks for payment before any inspection.'),
('RW-DEMO-006','Self-contained on a quiet close','Marian','self_contained',1,380000,38000,38000,30000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','fenced_compound','security_gate']::text[],'easy',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['selfcon_exterior','selfcon_interior']::text[],'A self-contained unit in a gated compound on a quiet close.'),
('RW-DEMO-007','One-bedroom flat with balcony','Marian','one_bedroom',1,550000,55000,55000,50000,'[{"label": "Annual service charge", "amount": 30000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','balcony','prepaid_meter','borehole_water','parking','fenced_compound','pop_ceiling']::text[],'easy',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['onebed_living','flats_exterior']::text[],'A first-floor one-bedroom flat with balcony, separate kitchen and parking.'),
('RW-DEMO-008','Two-bedroom flat in gated block','Marian','two_bedroom',2,850000,85000,85000,80000,'[{"label": "Annual service charge", "amount": 40000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','pop_ceiling']::text[],'easy',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['flats_exterior','onebed_living','kitchen']::text[],'A two-bedroom flat in a small gated block, with both rooms fitted with wardrobes.'),
('RW-DEMO-009','Three-bedroom family flat','Marian','three_bedroom',3,1500000,150000,150000,100000,'[{"label": "Annual service charge", "amount": 60000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','balcony','generator_backup','pop_ceiling']::text[],'easy',false,'awaiting_review',ARRAY[]::text[],true,ARRAY['family_house','onebed_living','kitchen']::text[],'A spacious three-bedroom flat for a family, with shared standby generator.'),
('RW-DEMO-010','Self-contained already let (demo)','Marian','self_contained',1,330000,33000,33000,25000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','fenced_compound']::text[],'easy',false,'documents_reviewed',ARRAY[]::text[],false,ARRAY['selfcon_interior']::text[],'Demonstration of an unavailable record: this fictional unit is marked as already let and is excluded from recommendations.'),
('RW-DEMO-011','One-bedroom flat in estate setting','State Housing','one_bedroom',1,600000,60000,60000,50000,'[{"label": "Estate dues (annual)", "amount": 24000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','pop_ceiling']::text[],'moderate',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['flats_exterior','onebed_living']::text[],'A one-bedroom flat in an estate-style setting with paved access.'),
('RW-DEMO-012','Two-bedroom flat with parking','State Housing','two_bedroom',2,950000,95000,95000,100000,'[{"label": "Estate dues (annual)", "amount": 36000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','balcony','pop_ceiling']::text[],'moderate',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['flats_exterior','kitchen','onebed_living']::text[],'A two-bedroom flat with two parking spaces and a balcony.'),
('RW-DEMO-013','Three-bedroom bungalow with compound','State Housing','three_bedroom',3,1800000,180000,180000,150000,'[{"label": "Estate dues (annual)", "amount": 48000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','generator_backup','pop_ceiling']::text[],'moderate',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['family_house','kitchen']::text[],'A detached three-bedroom bungalow in its own fenced compound.'),
('RW-DEMO-014','Executive self-contained studio','State Housing','self_contained',1,420000,42000,42000,40000,'[{"label": "Estate dues (annual)", "amount": 18000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','pop_ceiling']::text[],'moderate',false,'awaiting_review',ARRAY[]::text[],true,ARRAY['selfcon_interior','selfcon_exterior']::text[],'A larger studio-style self-contained unit with parking.'),
('RW-DEMO-015','Affordable single room','Calabar South','single_room',1,90000,9000,9000,5000,'[]'::jsonb,ARRAY['fenced_compound']::text[],'easy',false,'awaiting_review',ARRAY[]::text[],true,ARRAY['single_room','compound']::text[],'A basic single room with shared facilities. Water is fetched from a shared compound source in this demonstration record.'),
('RW-DEMO-016','Self-contained in family compound','Calabar South','self_contained',1,220000,22000,22000,15000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','borehole_water','fenced_compound']::text[],'easy',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['selfcon_exterior','selfcon_interior']::text[],'A modest self-contained unit in a family compound. Floors are not tiled in this demonstration record.'),
('RW-DEMO-017','One-bedroom flat, ground floor','Calabar South','one_bedroom',1,400000,40000,40000,30000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','prepaid_meter','fenced_compound']::text[],'easy',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['onebed_living','compound']::text[],'A ground-floor one-bedroom flat with separate kitchen.'),
('RW-DEMO-018','Two-bedroom flat, cash-only lister (demo)','Calabar South','two_bedroom',2,450000,90000,45000,40000,'[{"label": "Inspection fee demanded before viewing", "amount": 15000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','fenced_compound']::text[],'easy',false,'not_reviewed',ARRAY['price_far_below_area','cash_only','inspection_fee_demanded','pressure_to_pay_quickly']::text[],true,ARRAY['flats_exterior']::text[],'Demonstration risk example: the fictional lister accepts cash only, demands an inspection fee before viewing and pressures for quick payment.'),
('RW-DEMO-019','Self-contained in new development','Eight Miles','self_contained',1,200000,20000,20000,15000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','prepaid_meter','fenced_compound','parking']::text[],'limited',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['selfcon_exterior','selfcon_interior']::text[],'A new self-contained unit with more space for the price. The trade-off in this demonstration record is a longer trip into town.'),
('RW-DEMO-020','One-bedroom flat with large compound','Eight Miles','one_bedroom',1,350000,35000,35000,30000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','prepaid_meter','fenced_compound','parking','pop_ceiling']::text[],'limited',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['onebed_living','compound']::text[],'A one-bedroom flat in a wide compound with ample parking.'),
('RW-DEMO-021','Two-bedroom flat, newly built','Eight Miles','two_bedroom',2,600000,60000,60000,50000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','prepaid_meter','fenced_compound','parking','wardrobe','pop_ceiling']::text[],'limited',false,'awaiting_review',ARRAY[]::text[],true,ARRAY['flats_exterior','kitchen']::text[],'A newly built two-bedroom flat at a lower rent than similar demonstration flats closer to town.'),
('RW-DEMO-022','Three-bedroom bungalow with garden space','Eight Miles','three_bedroom',3,1200000,120000,120000,100000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','borehole_water','prepaid_meter','fenced_compound','parking','wardrobe','security_gate','pop_ceiling']::text[],'limited',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['family_house','kitchen']::text[],'A three-bedroom bungalow with outdoor space, for a family with its own transport.'),
('RW-DEMO-023','Serviced one-bedroom apartment','Parliamentary Extension','one_bedroom',1,650000,65000,65000,60000,'[{"label": "Annual service charge", "amount": 50000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','generator_backup','pop_ceiling','balcony']::text[],'moderate',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['onebed_living','flats_exterior']::text[],'A serviced one-bedroom apartment with shared standby generator and gated access.'),
('RW-DEMO-024','Two-bedroom apartment with generator backup','Parliamentary Extension','two_bedroom',2,1100000,110000,110000,100000,'[{"label": "Annual service charge", "amount": 60000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','generator_backup','pop_ceiling','balcony']::text[],'moderate',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['flats_exterior','onebed_living','kitchen']::text[],'A two-bedroom apartment in a managed block.'),
('RW-DEMO-025','Premium three-bedroom duplex','Parliamentary Extension','three_bedroom',3,2200000,220000,220000,200000,'[{"label": "Annual service charge", "amount": 100000}]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','parking','security_gate','fenced_compound','wardrobe','generator_backup','pop_ceiling','balcony']::text[],'moderate',false,'awaiting_review',ARRAY[]::text[],true,ARRAY['family_house','onebed_living','kitchen']::text[],'The highest-priced record in the demonstration set: a three-bedroom duplex with full amenities.'),
('RW-DEMO-026','Self-contained with steady-water borehole','Parliamentary Extension','self_contained',1,400000,40000,40000,30000,'[]'::jsonb,ARRAY['private_bathroom','kitchen','tiled_floors','prepaid_meter','borehole_water','security_gate','fenced_compound','wardrobe']::text[],'moderate',false,'documents_reviewed',ARRAY[]::text[],true,ARRAY['selfcon_interior','selfcon_exterior']::text[],'A well-finished self-contained unit in a gated compound.');
