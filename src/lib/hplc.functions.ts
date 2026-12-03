import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { sha256 } from './lab-foundation';
import { readAnalyticalFile } from './hplc-reader';
import { mapRows, calculateCalibration, calculateAssay, calibrationParameters, assayParameters, ENGINE_VERSION, PARSER_VERSION, type AnalyticalRow, type CalibrationResult } from './hplc-engine';
import type { Json } from '@/integrations/supabase/types';
const json=(value:unknown):NonNullable<Json>=>JSON.parse(JSON.stringify(value)) as NonNullable<Json>;
const sourceInput=z.object({rawFileId:z.string().uuid(),sheet:z.string().optional()});
export const getHplc=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const [datasets,calculations]=await Promise.all([context.supabase.from('hplc_datasets').select('*').order('created_at',{ascending:false}),context.supabase.from('hplc_calculations').select('*').order('created_at',{ascending:false})]);
  if(datasets.error)throw new Error(datasets.error.message);if(calculations.error)throw new Error(calculations.error.message);
  return {datasets:datasets.data,calculations:calculations.data};
});
export const previewHplc=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(sourceInput).handler(async({data,context})=>{
  const {data:file,error}=await context.supabase.from('raw_files').select('*').eq('id',data.rawFileId).single();
  if(error||!file)throw new Error('Original unavailable.');
  if(file.category!=='hplc_calibration'&&file.category!=='hplc_sample')throw new Error('Select an HPLC original.');
  const {data:blob,error:downloadError}=await context.supabase.storage.from('lab-originals').download(file.storage_path);
  if(downloadError||!blob)throw new Error('Original unavailable.');
  const bytes=await blob.arrayBuffer();if(await sha256(bytes)!==file.sha256_checksum||bytes.byteLength!==file.file_size_bytes)throw new Error('Original checksum mismatch.');
  const parsed=await readAnalyticalFile(bytes,file.original_filename,data.sheet);
  return {...parsed,rows:parsed.rows.slice(0,10),totalRows:parsed.rows.length,kind:file.category};
});
export const checkHplc=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(sourceInput.extend({mapping:z.record(z.string(),z.string())})).handler(async({data,context})=>{
  const {data:file,error}=await context.supabase.from('raw_files').select('*').eq('id',data.rawFileId).single();
  if(error||!file||(file.category!=='hplc_calibration'&&file.category!=='hplc_sample'))throw new Error('HPLC original unavailable.');
  const {data:blob,error:downloadError}=await context.supabase.storage.from('lab-originals').download(file.storage_path);if(downloadError||!blob)throw new Error('Original unavailable.');
  const bytes=await blob.arrayBuffer();if(await sha256(bytes)!==file.sha256_checksum||bytes.byteLength!==file.file_size_bytes)throw new Error('Original checksum mismatch.');
  try{const parsed=await readAnalyticalFile(bytes,file.original_filename,data.sheet);const v=mapRows(parsed.headers,parsed.rows,data.mapping,file.category);return {status:v.status,messages:v.messages,rowCount:v.rows.length};}
  catch(e){return {status:'invalid' as const,messages:[e instanceof Error?e.message:'Unable to parse original.'],rowCount:0};}
});
export const importHplc=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(sourceInput.extend({mapping:z.record(z.string(),z.string())})).handler(async({data,context})=>{
  const {data:allowed,error:roleError}=await context.supabase.rpc('can_write_lab');if(roleError||!allowed)throw new Error('Analyst or administrator access required.');
  const {data:file,error}=await context.supabase.from('raw_files').select('*').eq('id',data.rawFileId).single();
  if(error||!file||(file.category!=='hplc_calibration'&&file.category!=='hplc_sample'))throw new Error('HPLC original unavailable.');
  const {data:blob,error:downloadError}=await context.supabase.storage.from('lab-originals').download(file.storage_path);if(downloadError||!blob)throw new Error('Original unavailable.');
  const bytes=await blob.arrayBuffer();if(await sha256(bytes)!==file.sha256_checksum||bytes.byteLength!==file.file_size_bytes)throw new Error('Original checksum mismatch.');
  let validation:ReturnType<typeof mapRows>;
  try{const parsed=await readAnalyticalFile(bytes,file.original_filename,data.sheet);validation=mapRows(parsed.headers,parsed.rows,data.mapping,file.category);}catch(error){validation={rows:[],status:'invalid',messages:[error instanceof Error?error.message:'Unable to parse original.']};}
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const result=await supabaseAdmin.from('hplc_datasets').insert({raw_file_id:file.id,kind:file.category,parser_version:PARSER_VERSION,mapping:json({...data.mapping,worksheet:data.sheet??''}),rows:json(validation.rows),validation_status:validation.status,validation_messages:json(validation.messages),created_by:context.userId}).select().single();
  if(result.error)throw new Error(result.error.message);return result.data;
});
export const runHplc=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.discriminatedUnion('kind',[
  z.object({kind:z.literal('calibration'),datasetId:z.string().uuid(),parameters:calibrationParameters}),
  z.object({kind:z.literal('assay'),datasetId:z.string().uuid(),calibrationId:z.string().uuid(),parameters:assayParameters}),
])).handler(async({data,context})=>{
  const {data:allowed,error:roleError}=await context.supabase.rpc('can_write_lab');if(roleError||!allowed)throw new Error('Analyst or administrator access required.');
  const {data:dataset,error}=await context.supabase.from('hplc_datasets').select('*').eq('id',data.datasetId).single();
  if(error||!dataset||dataset.validation_status!=='valid')throw new Error('A valid parsed dataset is required.');
  if(dataset.kind!==(data.kind==='calibration'?'hplc_calibration':'hplc_sample'))throw new Error('Incorrect dataset category.');
  const {data:source,error:sourceError}=await context.supabase.from('raw_files').select('*').eq('id',dataset.raw_file_id).single();if(sourceError||!source)throw new Error('Source unavailable.');
  let result:unknown;
  if(data.kind==='calibration')result=calculateCalibration(dataset.rows as unknown as AnalyticalRow[],data.parameters);
  else {
    const {data:cal,error:calError}=await context.supabase.from('hplc_calculations').select('*').eq('id',data.calibrationId).eq('kind','calibration').single();if(calError||!cal)throw new Error('Calibration unavailable.');
    const {data:calDataset}=await context.supabase.from('hplc_datasets').select('raw_file_id').eq('id',cal.dataset_id).single();if(!calDataset)throw new Error('Calibration source unavailable.');
    const {data:calSource}=await context.supabase.from('raw_files').select('method,instrument').eq('id',calDataset.raw_file_id).single();
    if(!calSource||calSource.method!==source.method||calSource.instrument!==source.instrument)throw new Error('Calibration and sample must have matching method and instrument identifiers.');
    const {data:batch}=await context.supabase.from('batches').select('formulation_id').eq('id',source.batch_id).single();if(!batch)throw new Error('Batch metadata unavailable.');
    const {data:formulation}=await context.supabase.from('formulations').select('label_claim_mg').eq('id',batch.formulation_id).single();if(!formulation)throw new Error('Formulation label claim unavailable.');
    result=calculateAssay(dataset.rows as unknown as AnalyticalRow[],cal.result as unknown as CalibrationResult,formulation.label_claim_mg,data.parameters);
  }
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const saved=await supabaseAdmin.from('hplc_calculations').insert({dataset_id:dataset.id,calibration_id:data.kind==='assay'?data.calibrationId:null,kind:data.kind,engine_version:ENGINE_VERSION,parameters:json(data.parameters),result:json(result),created_by:context.userId}).select().single();
  if(saved.error)throw new Error(saved.error.message);return saved.data;
});