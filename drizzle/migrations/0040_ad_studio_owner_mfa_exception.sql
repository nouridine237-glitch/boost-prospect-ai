CREATE FUNCTION public._ad_studio_owner_ok() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = 'da34c34b-7f66-4103-aa6a-d29f8fe3f300'::uuid
    AND public.has_role(auth.uid(), 'admin')
    AND (
      coalesce(auth.jwt()->>'aal','') = 'aal2'
      OR EXISTS (SELECT 1 FROM auth.users u WHERE u.id = auth.uid() AND lower(u.email) = 'nouridine237@gmail.com' AND u.email_confirmed_at IS NOT NULL)
    )
$$;
REVOKE ALL ON FUNCTION public._ad_studio_owner_ok() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public._ad_studio_owner_ok() TO authenticated, service_role;

ALTER POLICY ad_studio_url_analyses_select_owner ON public.ad_studio_url_analyses USING (owner_id = auth.uid() AND public._ad_studio_owner_ok());
ALTER POLICY ad_studio_url_analyses_insert_owner ON public.ad_studio_url_analyses WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok() AND status = 'en_cours');
ALTER POLICY ad_studio_url_analyses_update_owner ON public.ad_studio_url_analyses USING (owner_id = auth.uid() AND public._ad_studio_owner_ok()) WITH CHECK (owner_id = auth.uid() AND public._ad_studio_owner_ok());
ALTER POLICY ad_studio_analysis_revisions_owner ON public.ad_studio_analysis_revisions USING (owner_id = auth.uid() AND public._ad_studio_owner_ok());