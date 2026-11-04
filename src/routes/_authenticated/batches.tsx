import { createFileRoute } from '@tanstack/react-router';
import { LabRecords } from '@/components/lab/records';
import { labQuery } from '@/lib/lab-query';
import { seo } from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/batches')({head:()=>seo('Batches','Manufacturing batches linked to pharmaceutical formulations.'),loader:({context})=>context.queryClient.ensureQueryData(labQuery),component:()=> <LabRecords kind="batches"/>});