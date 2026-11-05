import { describe,it,expect } from 'vitest';
import { webcrypto } from 'node:crypto';
import { canCreate,validateOriginal,sha256,projectInput,formulationInput,batchInput } from '@/lib/lab-foundation';
describe('Laboratory access rules',()=>{
  it('Viewer is read-only',()=>expect(canCreate(['viewer'])).toBe(false));
  it('Analyst can create laboratory records',()=>expect(canCreate(['analyst'])).toBe(true));
  it('Administrator can create laboratory records',()=>expect(canCreate(['administrator'])).toBe(true));
  it('Reviewer cannot create analyst records',()=>expect(canCreate(['reviewer'])).toBe(false));
  it('ML Scientist cannot create analyst records',()=>expect(canCreate(['ml_scientist'])).toBe(false));
  it('Unassigned accounts have no creation rights',()=>expect(canCreate([])).toBe(false));
});
describe('Original file integrity',()=>{
  it('accepts CSV, XLSX and TXT originals',()=>{for(const name of ['run.csv','run.xlsx','run.txt']) expect(()=>validateOriginal(name,3)).not.toThrow();expect(()=>validateOriginal('run.exe',3)).toThrow();});
  it('rejects empty originals',()=>expect(()=>validateOriginal('run.csv',0)).toThrow());
  it('matches the SHA-256 golden value and repeats exactly',async()=>{Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});const bytes=new TextEncoder().encode('abc').buffer;expect(await sha256(bytes)).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');expect(await sha256(bytes)).toBe(await sha256(bytes));});
  it('rejects missing project name',()=>expect(projectInput.safeParse({name:' '}).success).toBe(false));
  it('requires formulation parent and positive label claim',()=>{expect(formulationInput.safeParse({project_id:'invalid',name:'F',dosage_form:'tablet',version:1,label_claim_mg:500}).success).toBe(false);expect(formulationInput.safeParse({project_id:'00000000-0000-4000-8000-000000000001',name:'F',dosage_form:'tablet',version:1,label_claim_mg:0}).success).toBe(false);});
  it('requires batch linkage',()=>expect(batchInput.safeParse({batch_number:'B',manufacturing_date:'2026-11-04',batch_size:10}).success).toBe(false));
});