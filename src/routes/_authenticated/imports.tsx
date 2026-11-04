import { createFileRoute } from '@tanstack/react-router';
import { LabRecords } from '@/components/lab/records';
import { labQuery } from '@/lib/lab-query';
import { seo } from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/imports')({head:()=>seo('Original Files','Immutable original laboratory files with verified SHA-256 checksums.'),loader:({context})=>context.queryClient.ensureQueryData(labQuery),component:()=> <LabRecords kind="imports"/>});