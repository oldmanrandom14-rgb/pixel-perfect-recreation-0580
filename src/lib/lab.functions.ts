import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { projectInput, formulationInput, batchInput, fileInput, sha256, validateOriginal } from './lab-foundation';

export const getLab = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const results = await Promise.all([
    context.supabase.from('projects').select('*').order('created_at',{ascending:false}),
    context.supabase.from('formulations').select('*').order('created_at',{ascending:false}),
    context.supabase.from('batches').select('*').order('created_at',{ascending:false}),
    context.supabase.from('raw_files').select('*').order('uploaded_at',{ascending:false}),
    context.supabase.from('user_roles').select('role').eq('user_id',context.userId),
  ]);
  for (const result of results) if (result.error) throw new Error(result.error.message);
  return {projects:results[0]?.data ?? [], formulations:results[1]?.data ?? [], batches:results[2]?.data ?? [], files:results[3]?.data ?? [], roles:(results[4]?.data ?? []).map(r=>r.role)};
});
export const createProject = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(projectInput).handler(async ({data,context}) => {
  const result = await context.supabase.from('projects').insert({...data,created_by:context.userId}).select().single();
  if(result.error) throw new Error(result.error.message); return result.data;
});
export const createFormulation = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(formulationInput).handler(async ({data,context}) => {
  const result = await context.supabase.from('formulations').insert({...data,created_by:context.userId}).select().single();
  if(result.error) throw new Error(result.error.message); return result.data;
});
export const createBatch = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(batchInput).handler(async ({data,context}) => {
  const result = await context.supabase.from('batches').insert({...data,created_by:context.userId}).select().single();
  if(result.error) throw new Error(result.error.message); return result.data;
});
export const getAudit = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const {data:allowed,error:roleError} = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'administrator'});
  if(roleError || !allowed) throw new Error('Administrator access required.');
  const {data,error} = await context.supabase.from('audit_events').select('*').order('timestamp',{ascending:false}).limit(200);
  if(error) throw new Error(error.message); return data;
});
export const registerOriginal = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(fileInput).handler(async ({data,context})=>{
  if(!data.storage_path.startsWith(`${context.userId}/`)) throw new Error('Invalid file owner.');
  const {data:allowed}=await context.supabase.rpc('can_write_lab');if(!allowed)throw new Error('Analyst or administrator access required.');
  const {data:original,error:downloadError}=await context.supabase.storage.from('lab-originals').download(data.storage_path);
  if(downloadError || !original)throw new Error('Original file could not be verified.');
  validateOriginal(data.original_filename,original.size);
  const checksum=await sha256(await original.arrayBuffer());
  if(checksum!==data.sha256_checksum || original.size!==data.file_size_bytes)throw new Error('Original file verification failed.');
  const {data:batch,error:batchError}=await context.supabase.from('batches').select('id').eq('id',data.batch_id).single();
  if(batchError || !batch)throw new Error('Batch is unavailable.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:record,error}=await supabaseAdmin.from('raw_files').insert({...data,sha256_checksum:checksum,file_size_bytes:original.size,uploaded_by:context.userId}).select().single();
  if(error)throw new Error(error.message);return record;
});