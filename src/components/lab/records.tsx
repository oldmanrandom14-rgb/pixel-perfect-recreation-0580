import { useState, type FormEvent } from 'react';
import { useSuspenseQuery,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { FolderPlus, FlaskConical, Layers, Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table,TableHeader,TableRow,TableHead,TableBody,TableCell } from '@/components/ui/table';
import { PageTitle } from './ui-bits';
import { labQuery } from '@/lib/lab-query';
import { createProject,createFormulation,createBatch,registerOriginal } from '@/lib/lab.functions';
import { canCreate,sha256,validateOriginal } from '@/lib/lab-foundation';
import { supabase } from '@/integrations/supabase/client';
import { useLabSession } from './session';

export function LabRecords({kind}:{kind:'projects'|'formulations'|'batches'|'imports'}) {
  const {data}=useSuspenseQuery(labQuery);const queryClient=useQueryClient();const {user}=useLabSession();
  const addProject=useServerFn(createProject);const addFormulation=useServerFn(createFormulation);const addBatch=useServerFn(createBatch);const register=useServerFn(registerOriginal);
  const [open,setOpen]=useState(false);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [parent,setParent]=useState('');const [category,setCategory]=useState<'hplc_calibration'|'hplc_sample'|'dissolution'|'generic'>('hplc_calibration');
  const writable=canCreate(data.roles);const titles={projects:'Projects',formulations:'Formulations',batches:'Batches',imports:'Original Files'};const singular={projects:'project',formulations:'formulation',batches:'batch',imports:'original'};
  const parents=kind==='formulations'?data.projects.map(p=>({id:p.id,name:p.name})):kind==='batches'?data.formulations.map(f=>({id:f.id,name:`${f.name} · v${f.version}`})):data.batches.map(b=>({id:b.id,name:b.batch_number}));
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setMessage('');const form=new FormData(event.currentTarget);
    try {
      if(kind==='projects')await addProject({data:{name:String(form.get('name')),description:String(form.get('description'))}});
      else if(kind==='formulations')await addFormulation({data:{project_id:parent,name:String(form.get('name')),dosage_form:String(form.get('dosage_form')),label_claim_mg:Number(form.get('label_claim_mg')),version:Number(form.get('version'))}});
      else if(kind==='batches')await addBatch({data:{formulation_id:parent,batch_number:String(form.get('name')),manufacturing_date:String(form.get('manufacturing_date')),batch_size:Number(form.get('batch_size'))}});
      else {
        if(!user)throw new Error('Please sign in again.');const file=form.get('file');if(!(file instanceof File))throw new Error('Select a file.');validateOriginal(file.name,file.size);
        const checksum=await sha256(await file.arrayBuffer());const path=`${user.id}/${crypto.randomUUID()}/${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
        const {error}=await supabase.storage.from('lab-originals').upload(path,file,{upsert:false});if(error)throw error;
        try {await register({data:{original_filename:file.name,storage_path:path,sha256_checksum:checksum,file_size_bytes:file.size,mime_type:file.type||'application/octet-stream',category,batch_id:parent,instrument:String(form.get('instrument')),method:String(form.get('method'))}});}catch(error){throw new Error(`Original retained at ${path}. Registration failed: ${error instanceof Error?error.message:'Unknown error'}`);}
      }
      await queryClient.invalidateQueries({queryKey:labQuery.queryKey});setOpen(false);setParent('');setMessage(kind==='imports'?'Original preserved and checksum verified. Awaiting parsing.':'Record saved.');
    }catch(error){setMessage(error instanceof Error?error.message:'Unable to save record.');}finally{setBusy(false);}
  }
  async function download(path:string,name:string){setMessage('');const {data:blob,error}=await supabase.storage.from('lab-originals').download(path);if(error){setMessage(error.message);return;}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
  const field=(name:string,label:string,type='text',defaultValue?:string)=> <div className="space-y-1.5"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} defaultValue={defaultValue} required={name!=='description'} min={type==='number'?1:undefined} step={name==='label_claim_mg'?'any':undefined}/></div>;
  return <section className="mx-auto max-w-7xl space-y-5"><PageTitle title={titles[kind]} sub="Laboratory records · UTC timestamps" right={writable&&<Button onClick={()=>setOpen(!open)}><Upload className="mr-2 h-4 w-4"/>{kind==='imports'?'Store original':`New ${singular[kind]}`}</Button>}/>
  {data.roles.length===0&&<div className="border-l-4 border-warning bg-warning-soft p-4 text-sm text-warning">Your account is awaiting a laboratory role assignment.</div>}
  {open&&<form onSubmit={submit} className="grid gap-4 border-y py-6 sm:grid-cols-2 lg:grid-cols-3">{kind!=='projects'&&<div className="space-y-1.5"><Label>{kind==='formulations'?'Project':kind==='batches'?'Formulation':'Batch'}</Label><Select value={parent} onValueChange={setParent} required><SelectTrigger aria-label={kind==='formulations'?'Project':kind==='batches'?'Formulation':'Batch'}><SelectValue placeholder="Select record"/></SelectTrigger><SelectContent>{parents.map(p=><SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>}
  {kind!=='imports'&&field('name',kind==='batches'?'Batch number':'Name')}{kind==='projects'&&field('description','Description')}
  {kind==='formulations'&&<>{field('dosage_form','Dosage form')}{field('label_claim_mg','Label claim (mg)','number')}{field('version','Version','number','1')}</>}
  {kind==='batches'&&<>{field('manufacturing_date','Manufacturing date','date')}{field('batch_size','Batch size (units)','number')}</>}
  {kind==='imports'&&<><div className="space-y-1.5"><Label>File category</Label><Select value={category} onValueChange={v=>setCategory(v as typeof category)}><SelectTrigger aria-label="File category"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="hplc_calibration">HPLC calibration</SelectItem><SelectItem value="hplc_sample">HPLC sample</SelectItem><SelectItem value="dissolution">Dissolution time points</SelectItem><SelectItem value="generic">Generic analytical data</SelectItem></SelectContent></Select></div>{field('instrument','Instrument identifier')}{field('method','Method identifier')}<div className="space-y-1.5"><Label htmlFor="file">Original file</Label><Input id="file" name="file" type="file" accept=".csv,.xlsx,.txt" required/></div></>}
  <div className="flex items-end gap-2"><Button disabled={busy || (kind!=='projects'&&!parent)}>{busy?'Saving…':'Save'}</Button><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button></div></form>}
  {message&&<p role="status" className="break-all text-sm text-muted-foreground">{message}</p>}
  <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>{kind==='imports'?'Original file':'Name'}</TableHead><TableHead>{kind==='projects'?'Description':kind==='formulations'?'Project':kind==='batches'?'Formulation':'Batch'}</TableHead><TableHead>{kind==='imports'?'SHA-256':kind==='formulations'?'Label claim':'Status'}</TableHead><TableHead>{kind==='imports'?'Uploaded (UTC)':'Created (UTC)'}</TableHead>{kind==='imports'&&<TableHead/>}</TableRow></TableHeader><TableBody>
  {kind==='projects'&&data.projects.map(p=><TableRow key={p.id}><TableCell className="font-medium">{p.name}</TableCell><TableCell>{p.description||'—'}</TableCell><TableCell>{p.status}</TableCell><TableCell>{new Date(p.created_at).toISOString().slice(0,19).replace('T',' ')}</TableCell></TableRow>)}
  {kind==='formulations'&&data.formulations.map(f=><TableRow key={f.id}><TableCell className="font-medium">{f.name} · v{f.version}<div className="text-xs text-muted-foreground">{f.dosage_form}</div></TableCell><TableCell>{data.projects.find(p=>p.id===f.project_id)?.name}</TableCell><TableCell>{f.label_claim_mg} mg</TableCell><TableCell>{new Date(f.created_at).toISOString().slice(0,19).replace('T',' ')}</TableCell></TableRow>)}
  {kind==='batches'&&data.batches.map(b=><TableRow key={b.id}><TableCell className="font-medium">{b.batch_number}<div className="text-xs text-muted-foreground">{b.batch_size} units · {b.manufacturing_date}</div></TableCell><TableCell>{data.formulations.find(f=>f.id===b.formulation_id)?.name}</TableCell><TableCell>{b.status}</TableCell><TableCell>{new Date(b.created_at).toISOString().slice(0,19).replace('T',' ')}</TableCell></TableRow>)}
  {kind==='imports'&&data.files.map(f=><TableRow key={f.id}><TableCell className="font-medium">{f.original_filename}<div className="text-xs text-muted-foreground">{f.category} · {f.status} · {f.file_size_bytes} bytes</div><div className="text-xs text-muted-foreground">{f.instrument} · {f.method}</div></TableCell><TableCell>{data.batches.find(b=>b.id===f.batch_id)?.batch_number}</TableCell><TableCell className="max-w-64 break-all font-mono text-xs">{f.sha256_checksum}</TableCell><TableCell className="whitespace-nowrap">{new Date(f.uploaded_at).toISOString().slice(0,19).replace('T',' ')}</TableCell><TableCell><Button variant="ghost" size="icon" title="Download original" aria-label={`Download ${f.original_filename}`} onClick={()=>void download(f.storage_path,f.original_filename)}><Download className="h-4 w-4"/></Button></TableCell></TableRow>)}
  </TableBody></Table></div>
  {(kind==='projects'?data.projects:kind==='formulations'?data.formulations:kind==='batches'?data.batches:data.files).length===0&&<div className="py-12 text-center text-muted-foreground"><FolderPlus className="mx-auto mb-3 h-8 w-8"/><p>No {titles[kind].toLowerCase()} yet.</p></div>}
  <nav className="flex flex-wrap gap-2 border-t pt-5"><Button asChild variant="outline"><Link to="/projects"><FolderPlus className="mr-2 h-4 w-4"/>Projects</Link></Button><Button asChild variant="outline"><Link to="/formulations"><FlaskConical className="mr-2 h-4 w-4"/>Formulations</Link></Button><Button asChild variant="outline"><Link to="/batches"><Layers className="mr-2 h-4 w-4"/>Batches</Link></Button><Button asChild variant="outline"><Link to="/imports"><Upload className="mr-2 h-4 w-4"/>Original files</Link></Button></nav></section>;
}