import { createFileRoute } from '@tanstack/react-router';
import { HplcWorkspace } from '@/components/lab/hplc-workspace';
import { labQuery } from '@/lib/lab-query';
import { hplcQuery } from '@/lib/hplc-query';
import { seo } from '@/lib/seo';
export const Route=createFileRoute('/_authenticated/hplc-lab')({head:()=>seo('HPLC Laboratory','Mapped HPLC originals, traceable linear calibration and drug-amount-per-unit assay results.'),loader:async({context})=>{await Promise.all([context.queryClient.ensureQueryData(labQuery),context.queryClient.ensureQueryData(hplcQuery)]);},component:HplcWorkspace});