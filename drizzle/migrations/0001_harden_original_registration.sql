REVOKE INSERT ON public.raw_files FROM authenticated;
REVOKE ALL ON FUNCTION public.create_lab_profile() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_lab_creation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_audit_mutation() FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.record_lab_creation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.audit_events(user_id,action,entity_type,entity_id,new_value) VALUES(coalesce(auth.uid(),(to_jsonb(NEW)->>'uploaded_by')::uuid,(to_jsonb(NEW)->>'created_by')::uuid),'create',TG_TABLE_NAME,NEW.id,to_jsonb(NEW)); RETURN NEW; END $$;