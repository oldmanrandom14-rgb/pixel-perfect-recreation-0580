import { z } from 'zod';
import type { Enums } from '@/integrations/supabase/types';

export const projectInput = z.object({ name: z.string().trim().min(1), description: z.string().default('') });
export const formulationInput = z.object({ project_id: z.string().uuid(), name: z.string().trim().min(1), dosage_form: z.string().trim().min(1), label_claim_mg: z.number().positive(), version: z.number().int().positive() });
export const batchInput = z.object({ formulation_id: z.string().uuid(), batch_number: z.string().trim().min(1), manufacturing_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), batch_size: z.number().int().positive() });
export const fileInput = z.object({ original_filename: z.string().min(1), storage_path: z.string().min(1), sha256_checksum: z.string().regex(/^[a-f0-9]{64}$/), file_size_bytes: z.number().int().positive(), mime_type: z.string(), category: z.enum(['hplc_calibration','hplc_sample','dissolution','generic']), batch_id: z.string().uuid(), instrument: z.string().trim().min(1), method: z.string().trim().min(1) });
export function canCreate(roles: Enums<'app_role'>[]) { return roles.includes('analyst') || roles.includes('administrator'); }
export function validateOriginal(name: string, size: number) {
  if (!/\.(csv|xlsx|txt)$/i.test(name)) throw new Error('Choose a CSV, XLSX or TXT file.');
  if (size <= 0) throw new Error('The file is empty.');
}
export async function sha256(bytes: ArrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2,'0')).join('');
}