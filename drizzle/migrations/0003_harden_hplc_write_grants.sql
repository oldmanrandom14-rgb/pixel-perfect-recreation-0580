REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.hplc_datasets FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.hplc_calculations FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON public.hplc_datasets, public.hplc_calculations FROM PUBLIC, anon;
GRANT SELECT ON public.hplc_datasets, public.hplc_calculations TO authenticated;
GRANT ALL ON public.hplc_datasets, public.hplc_calculations TO service_role;