import { createFileRoute } from '@tanstack/react-router';
import { LabRecords } from '@/components/lab/records';
import { labQuery } from '@/lib/lab-query';
import { seo } from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/formulations')({head:()=>seo('Formulations','Versioned laboratory formulations linked to projects.'),loader:({context})=>context.queryClient.ensureQueryData(labQuery),component:()=> <LabRecords kind="formulations"/>});