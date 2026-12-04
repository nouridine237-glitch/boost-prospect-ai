CREATE TABLE public.ad_studio_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  brief text NOT NULL DEFAULT '' CHECK (char_length(brief) <= 4000),
  analysis_id uuid REFERENCES public.ad_studio_url_analyses(id) ON DELETE SET NULL,
  generations_used integer NOT NULL DEFAULT 0 CHECK (generations_used BETWEEN 0 AND 20),
  generation_limit integer NOT NULL DEFAULT 20 CHECK (generation_limit = 20),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, DELETE ON public.ad_studio_campaigns TO authenticated;
GRANT INSERT (name, brief, analysis_id) ON public.ad_studio_campaigns TO authenticated;
GRANT UPDATE (name, brief, analysis_id) ON public.ad_studio_campaigns TO authenticated;
GRANT ALL ON public.ad_studio_campaigns TO service_role;
ALTER TABLE public.ad_studio_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY ad_studio_campaigns_owner ON public.ad_studio_campaigns FOR ALL TO authenticated
  USING (owner_id = auth.uid() AND public._ad_studio_owner_ok())
  WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok());

CREATE TABLE public.ad_studio_creatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  campaign_id uuid NOT NULL REFERENCES public.ad_studio_campaigns(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('facebook','instagram','tiktok','google','whatsapp')),
  language text NOT NULL CHECK (language IN ('fr','en')),
  objective text NOT NULL DEFAULT '' CHECK (char_length(objective) <= 300),
  variants jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ad_studio_creatives_campaign ON public.ad_studio_creatives (campaign_id, created_at DESC);
GRANT SELECT, DELETE ON public.ad_studio_creatives TO authenticated;
GRANT ALL ON public.ad_studio_creatives TO service_role;
ALTER TABLE public.ad_studio_creatives ENABLE ROW LEVEL SECURITY;
CREATE POLICY ad_studio_creatives_owner ON public.ad_studio_creatives FOR SELECT TO authenticated
  USING (owner_id = auth.uid() AND public._ad_studio_owner_ok());
CREATE POLICY ad_studio_creatives_owner_delete ON public.ad_studio_creatives FOR DELETE TO authenticated
  USING (owner_id = auth.uid() AND public._ad_studio_owner_ok());

CREATE FUNCTION public.ad_studio_reserve_generation(_campaign uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE used integer;
BEGIN
  IF NOT public._ad_studio_owner_ok() THEN RAISE EXCEPTION 'ACCES_REFUSE'; END IF;
  UPDATE public.ad_studio_campaigns SET generations_used = generations_used + 1
   WHERE id = _campaign AND owner_id = auth.uid() AND generations_used < generation_limit
   RETURNING generations_used INTO used;
  IF used IS NULL THEN RAISE EXCEPTION 'BUDGET_ATTEINT'; END IF;
  RETURN used;
END $$;

CREATE FUNCTION public.ad_studio_settle_generation(_campaign uuid, _ok boolean, _platform text, _language text, _objective text, _variants jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_id uuid;
BEGIN
  IF NOT public._ad_studio_owner_ok() THEN RAISE EXCEPTION 'ACCES_REFUSE'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.ad_studio_campaigns WHERE id = _campaign AND owner_id = auth.uid() AND generations_used > 0) THEN RAISE EXCEPTION 'INTROUVABLE'; END IF;
  IF NOT _ok THEN
    UPDATE public.ad_studio_campaigns SET generations_used = generations_used - 1 WHERE id = _campaign;
    RETURN NULL;
  END IF;
  INSERT INTO public.ad_studio_creatives (owner_id, campaign_id, platform, language, objective, variants)
  VALUES (auth.uid(), _campaign, _platform, _language, _objective, _variants) RETURNING id INTO new_id;
  RETURN new_id;
END $$;
REVOKE ALL ON FUNCTION public.ad_studio_reserve_generation(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ad_studio_settle_generation(uuid, boolean, text, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ad_studio_reserve_generation(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.ad_studio_settle_generation(uuid, boolean, text, text, text, jsonb) TO authenticated, service_role;