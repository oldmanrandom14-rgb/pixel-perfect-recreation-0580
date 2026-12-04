import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ErrorBar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { labQuery } from '@/lib/lab-query';
import { hplcQuery } from '@/lib/hplc-query';
import { batchSamples, summarizeBatches } from '@/lib/batch-results';
import { downloadCsv } from '@/lib/csv-export';
import { seo } from '@/lib/seo';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/_authenticated/batch-compare')({
  head: () => seo('Batch Results & Comparison', 'Measured HPLC assay results grouped by batch, with side-by-side comparison and CSV export.'),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(labQuery), context.queryClient.ensureQueryData(hplcQuery)]); },
  component: BatchCompare,
});
const f = (v: number | null, d = 2) => (v === null ? '—' : v.toFixed(d));
function BatchCompare() {
  const { data: lab } = useSuspenseQuery(labQuery); const { data: hplc } = useSuspenseQuery(hplcQuery);
  const samples = useMemo(() => batchSamples(hplc.calculations, hplc.datasets, lab.files, lab.batches), [hplc, lab]);
  const summaries = useMemo(() => summarizeBatches(samples, lab.batches), [samples, lab.batches]);
  const [picked, setPicked] = useState<string[]>(() => summaries.filter((s) => s.n).slice(0, 4).map((s) => s.batchId));
  const shown = summaries.filter((s) => picked.includes(s.batchId));
  const chart = shown.filter((s) => s.mean !== null).map((s) => ({ batch: s.batchNumber, mean: s.mean, sd: s.sd ?? 0 }));
  const exportSummary = () => downloadCsv('batch-comparison.csv', shown.map((s) => ({ batch: s.batchNumber, assay_calculations: s.calculations, samples: s.n, mean_assay_percent: s.mean, sd: s.sd, rsd_percent: s.rsd, min: s.min, max: s.max, out_of_specification: s.oosCount, latest_result: s.latestAt })));
  const exportSamples = () => downloadCsv('batch-sample-results.csv', samples.filter((s) => picked.includes(s.batchId)).map((s) => ({ batch: s.batchNumber, calculation_id: s.calculationId, calculated_at: s.createdAt, sample_id: s.sampleId, mg_per_unit: s.mgPerUnit, assay_percent: s.assayPercent, out_of_specification: s.oos, flags: s.flags.join('; ') })));
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold">Batch results & comparison</h1><p className="text-sm text-muted-foreground">Stored HPLC assay results grouped by the batch of their original file. Statistics are descriptive only; no batch release decision is made here.</p></div>
      <section className="rounded-lg border bg-card p-4">
        <div className="mb-3 grid gap-2 sm:flex sm:items-center sm:justify-between"><h2 className="font-medium">Select batches to compare</h2>
          <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={exportSummary} disabled={!shown.length}><Download className="size-4" /> Comparison CSV</Button><Button variant="outline" size="sm" onClick={exportSamples} disabled={!shown.length}><Download className="size-4" /> Sample results CSV</Button></div></div>
        {lab.batches.length ? <div className="flex flex-wrap gap-2">{summaries.map((s) => (
          <label key={s.batchId} className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"><input type="checkbox" checked={picked.includes(s.batchId)} onChange={(e) => setPicked((p) => e.target.checked ? [...p, s.batchId] : p.filter((x) => x !== s.batchId))} />{s.batchNumber}<span className="text-xs text-muted-foreground">({s.n} results)</span></label>))}</div>
          : <p className="text-sm text-muted-foreground">No batches yet. Create a batch, then calculate an assay in the HPLC Laboratory.</p>}
      </section>
      {chart.length > 0 && <section className="rounded-lg border bg-card p-4"><h2 className="mb-3 font-medium">Mean assay (% of label claim) ± SD</h2><div className="h-72"><ResponsiveContainer><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="batch" fontSize={12} /><YAxis fontSize={12} domain={['auto', 'auto']} /><Tooltip /><Bar dataKey="mean" fill="var(--primary)" name="Mean assay %"><ErrorBar dataKey="sd" width={6} stroke="var(--foreground)" /></Bar></BarChart></ResponsiveContainer></div></section>}
      <section className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-sm"><thead className="bg-muted/50 text-left"><tr>{['Batch', 'Calculations', 'Samples', 'Mean %', 'SD', 'RSD %', 'Min %', 'Max %', 'Out of spec', 'Latest'].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{shown.length ? shown.map((s) => <tr key={s.batchId} className="border-t"><td className="px-3 py-2 font-medium">{s.batchNumber}</td><td className="px-3 py-2">{s.calculations}</td><td className="px-3 py-2">{s.n}</td><td className="px-3 py-2">{f(s.mean)}</td><td className="px-3 py-2">{f(s.sd)}</td><td className="px-3 py-2">{f(s.rsd)}</td><td className="px-3 py-2">{f(s.min)}</td><td className="px-3 py-2">{f(s.max)}</td><td className="px-3 py-2">{s.oosCount}</td><td className="px-3 py-2">{s.latestAt ? new Date(s.latestAt).toLocaleString() : '—'}</td></tr>)
            : <tr><td colSpan={10} className="px-3 py-6 text-center text-muted-foreground">Select at least one batch.</td></tr>}</tbody></table>
      </section>
    </div>
  );
}
