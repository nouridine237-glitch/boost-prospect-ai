ALTER TABLE public.ad_studio_video_projects ADD CONSTRAINT vp_budget_max CHECK (budget_amount IS NULL OR budget_amount <= 10000000) NOT VALID;

CREATE OR REPLACE FUNCTION public._ad_studio_scenes_ok(_scenes jsonb, _target integer, _require_valid boolean) RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path TO 'public' AS $$
DECLARE s jsonb; total integer := 0; d jsonb;
BEGIN
  IF jsonb_typeof(_scenes) <> 'array' OR jsonb_array_length(_scenes) NOT BETWEEN 1 AND 12 THEN RETURN false; END IF;
  FOR s IN SELECT * FROM jsonb_array_elements(_scenes) LOOP
    IF jsonb_typeof(s) <> 'object' THEN RETURN false; END IF;
    d := s->'duration';
    IF d IS NULL OR jsonb_typeof(d) <> 'number' OR (d::text)::numeric <> floor((d::text)::numeric) OR (d::text)::numeric NOT BETWEEN 1 AND 30 THEN RETURN false; END IF;
    IF jsonb_typeof(s->'visual') IS DISTINCT FROM 'string' OR length(s->>'visual') > 1000
       OR jsonb_typeof(s->'onScreenText') IS DISTINCT FROM 'string' OR length(s->>'onScreenText') > 200
       OR jsonb_typeof(s->'narration') IS DISTINCT FROM 'string' OR length(s->>'narration') > 600
       OR jsonb_typeof(s->'notes') IS DISTINCT FROM 'string' OR length(s->>'notes') > 500 THEN RETURN false; END IF;
    IF _require_valid AND btrim(s->>'visual') = '' THEN RETURN false; END IF;
    total := total + (d::text)::integer;
  END LOOP;
  RETURN NOT _require_valid OR total = _target;
END $$;
REVOKE EXECUTE ON FUNCTION public._ad_studio_scenes_ok(jsonb, integer, boolean) FROM public, anon;

CREATE OR REPLACE FUNCTION public.ad_studio_video_project_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.owner_id <> OLD.owner_id OR NEW.campaign_id <> OLD.campaign_id OR NEW.created_at <> OLD.created_at
     OR NEW.duration_seconds <> OLD.duration_seconds OR NEW.format <> OLD.format THEN RAISE EXCEPTION 'Immutable'; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.ad_studio_storyboard_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE cur integer; target integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(NEW.project_id::text || ':storyboard', 0));
    SELECT COALESCE(max(version), 0) INTO cur FROM public.ad_studio_storyboards WHERE project_id = NEW.project_id;
    IF NEW.version <> cur + 1 THEN RAISE EXCEPTION 'CONFLIT_VERSION'; END IF;
    IF NOT public._ad_studio_scenes_ok(NEW.scenes, 0, false) THEN RAISE EXCEPTION 'SCENES_INVALIDES'; END IF;
    NEW.owner_id := auth.uid();
    NEW.validated_at := NULL; NEW.created_at := now();
    RETURN NEW;
  END IF;
  IF (NEW.id, NEW.project_id, NEW.owner_id, NEW.version, NEW.scenes, NEW.created_at) IS DISTINCT FROM (OLD.id, OLD.project_id, OLD.owner_id, OLD.version, OLD.scenes, OLD.created_at)
     OR OLD.validated_at IS NOT NULL OR NEW.validated_at IS NULL THEN RAISE EXCEPTION 'VERSION_IMMUABLE'; END IF;
  SELECT duration_seconds INTO target FROM public.ad_studio_video_projects WHERE id = OLD.project_id;
  IF target IS NULL OR NOT public._ad_studio_scenes_ok(OLD.scenes, target, true) THEN RAISE EXCEPTION 'VALIDATION_REFUSEE'; END IF;
  NEW.validated_at := now();
  RETURN NEW;
END $$;