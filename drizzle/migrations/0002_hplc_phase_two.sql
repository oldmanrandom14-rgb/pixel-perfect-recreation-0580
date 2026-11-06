CREATE TABLE public.hplc_datasets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), raw_file_id uuid NOT NULL REFERENCES public.raw_files(id),
 kind text NOT NULL CHECK (kind IN ('hplc_calibration','hplc_sample')), parser_version text NOT NULL,
 mapping jsonb NOT NULL, rows jsonb NOT NULL, validation_messages jsonb NOT NULL,
 validation_status text NOT NULL CHECK (validation_status IN ('valid','invalid')), created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hplc_datasets TO authenticated;
GRANT ALL ON public.hplc_datasets TO service_role;
ALTER TABLE public.hplc_datasets ENABLE ROW LEVEL SECURITY;
CREATE POLICY hplc_dataset_read ON public.hplc_datasets FOR SELECT TO authenticated USING (public.is_lab_member());
CREATE TABLE public.hplc_calculations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), dataset_id uuid NOT NULL REFERENCES public.hplc_datasets(id),
 calibration_id uuid REFERENCES public.hplc_calculations(id), kind text NOT NULL CHECK (kind IN ('calibration','assay')),
 engine_version text NOT NULL, parameters jsonb NOT NULL, result jsonb NOT NULL,
 created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((kind = 'calibration' AND calibration_id IS NULL) OR (kind = 'assay' AND calibration_id IS NOT NULL))
);
GRANT SELECT ON public.hplc_calculations TO authenticated;
GRANT ALL ON public.hplc_calculations TO service_role;
ALTER TABLE public.hplc_calculations ENABLE ROW LEVEL SECURITY;
CREATE POLICY hplc_calculation_read ON public.hplc_calculations FOR SELECT TO authenticated USING (public.is_lab_member());
CREATE INDEX hplc_dataset_source_idx ON public.hplc_datasets(raw_file_id);
CREATE INDEX hplc_calculation_dataset_idx ON public.hplc_calculations(dataset_id);
CREATE INDEX hplc_calculation_reference_idx ON public.hplc_calculations(calibration_id);
CREATE TRIGGER audit_hplc_dataset AFTER INSERT ON public.hplc_datasets FOR EACH ROW EXECUTE FUNCTION public.record_lab_creation();
CREATE TRIGGER audit_hplc_calculation AFTER INSERT ON public.hplc_calculations FOR EACH ROW EXECUTE FUNCTION public.record_lab_creation();
CREATE TRIGGER immutable_hplc_dataset BEFORE UPDATE OR DELETE ON public.hplc_datasets FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();
CREATE TRIGGER immutable_hplc_calculation BEFORE UPDATE OR DELETE ON public.hplc_calculations FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_mutation();