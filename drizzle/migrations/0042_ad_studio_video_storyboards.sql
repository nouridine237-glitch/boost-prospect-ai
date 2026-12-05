CREATE TABLE public.ad_studio_video_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  campaign_id uuid NOT NULL REFERENCES public.ad_studio_campaigns(id),
  name text NOT NULL DEFAULT '',
  platform text NOT NULL,
  objective text NOT NULL DEFAULT '',
  language text NOT NULL,
  duration_seconds smallint NOT NULL,
  format text NOT NULL,
  budget_amount numeric(12,2),
  budget_currency text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vp_platform CHECK (platform IN ('facebook','instagram','tiktok','google','whatsapp')),
  CONSTRAINT vp_language CHECK (language IN ('fr','en')),
  CONSTRAINT vp_duration CHECK (duration_seconds IN (6,10,15,30)),
  CONSTRAINT vp_format CHECK (format IN ('9:16','1:1','16:9')),
  CONSTRAINT vp_budget CHECK ((budget_amount IS NULL AND budget_currency IS NULL) OR (budget_amount > 0 AND budget_currency IN ('XAF','USD','EUR')))
);
GRANT SELECT, INSERT, UPDATE ON public.ad_studio_video_projects TO authenticated;
GRANT ALL ON public.ad_studio_video_projects TO service_role;
ALTER TABLE public.ad_studio_video_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY vp_select ON public.ad_studio_video_projects FOR SELECT TO authenticated USING (owner_id = auth.uid() AND public._ad_studio_owner_ok());
CREATE POLICY vp_insert ON public.ad_studio_video_projects FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok()
  AND EXISTS (SELECT 1 FROM public.ad_studio_campaigns c WHERE c.id = campaign_id AND c.owner_id = auth.uid()));
CREATE POLICY vp_update ON public.ad_studio_video_projects FOR UPDATE TO authenticated USING (owner_id = auth.uid() AND public._ad_studio_owner_ok()) WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok());

CREATE OR REPLACE FUNCTION public.ad_studio_video_project_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.owner_id <> OLD.owner_id OR NEW.campaign_id <> OLD.campaign_id OR NEW.created_at <> OLD.created_at THEN RAISE EXCEPTION 'Immutable'; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER ad_studio_video_project_guard BEFORE UPDATE ON public.ad_studio_video_projects FOR EACH ROW EXECUTE FUNCTION public.ad_studio_video_project_guard();

CREATE TABLE public.ad_studio_storyboards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.ad_studio_video_projects(id),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  version integer NOT NULL,
  scenes jsonb NOT NULL,
  validated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, version),
  CONSTRAINT sb_scenes_array CHECK (jsonb_typeof(scenes) = 'array' AND jsonb_array_length(scenes) BETWEEN 1 AND 12)
);
GRANT SELECT, INSERT, UPDATE ON public.ad_studio_storyboards TO authenticated;
GRANT ALL ON public.ad_studio_storyboards TO service_role;
ALTER TABLE public.ad_studio_storyboards ENABLE ROW LEVEL SECURITY;
CREATE POLICY sb_select ON public.ad_studio_storyboards FOR SELECT TO authenticated USING (owner_id = auth.uid() AND public._ad_studio_owner_ok());
CREATE POLICY sb_insert ON public.ad_studio_storyboards FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok()
  AND EXISTS (SELECT 1 FROM public.ad_studio_video_projects p WHERE p.id = project_id AND p.owner_id = auth.uid()));
CREATE POLICY sb_update ON public.ad_studio_storyboards FOR UPDATE TO authenticated USING (owner_id = auth.uid() AND public._ad_studio_owner_ok()) WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok());

CREATE OR REPLACE FUNCTION public.ad_studio_storyboard_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE cur integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(NEW.project_id::text || ':storyboard', 0));
    SELECT COALESCE(max(version), 0) INTO cur FROM public.ad_studio_storyboards WHERE project_id = NEW.project_id;
    IF NEW.version <> cur + 1 THEN RAISE EXCEPTION 'CONFLIT_VERSION'; END IF;
    NEW.validated_at := NULL; NEW.created_at := now();
    RETURN NEW;
  END IF;
  IF (NEW.id, NEW.project_id, NEW.owner_id, NEW.version, NEW.scenes, NEW.created_at) IS DISTINCT FROM (OLD.id, OLD.project_id, OLD.owner_id, OLD.version, OLD.scenes, OLD.created_at)
     OR OLD.validated_at IS NOT NULL OR NEW.validated_at IS NULL THEN RAISE EXCEPTION 'VERSION_IMMUABLE'; END IF;
  NEW.validated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER ad_studio_storyboard_guard BEFORE INSERT OR UPDATE ON public.ad_studio_storyboards FOR EACH ROW EXECUTE FUNCTION public.ad_studio_storyboard_guard();