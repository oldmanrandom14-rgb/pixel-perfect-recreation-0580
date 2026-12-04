/** Groups stored HPLC assay results by manufacturing batch. Pure: no I/O. */
type Calc = { id: string; kind: string; dataset_id: string; created_at: string; result: unknown };
type Dataset = { id: string; raw_file_id: string };
type File = { id: string; batch_id: string };
type Batch = { id: string; batch_number: string; formulation_id: string };
export type SampleResult = { batchId: string; batchNumber: string; calculationId: string; createdAt: string; sampleId: string; mgPerUnit: number; assayPercent: number; oos: boolean | null; flags: string[] };
export type BatchSummary = { batchId: string; batchNumber: string; formulationId: string; calculations: number; n: number; mean: number | null; sd: number | null; rsd: number | null; min: number | null; max: number | null; oosCount: number; latestAt: string | null };

export function batchSamples(calcs: Calc[], datasets: Dataset[], files: File[], batches: Batch[]): SampleResult[] {
  const ds = new Map(datasets.map((d) => [d.id, d])), fs = new Map(files.map((f) => [f.id, f])), bs = new Map(batches.map((b) => [b.id, b]));
  const out: SampleResult[] = [];
  for (const c of calcs) {
    if (c.kind !== "assay") continue;
    const b = bs.get(fs.get(ds.get(c.dataset_id)?.raw_file_id ?? "")?.batch_id ?? "");
    const samples = (c.result as { samples?: unknown[] } | null)?.samples;
    if (!b || !Array.isArray(samples)) continue;
    for (const s of samples as Record<string, unknown>[]) {
      const a = Number(s["assayPercent"]), m = Number(s["mgPerUnit"]);
      if (!Number.isFinite(a)) continue;
      out.push({ batchId: b.id, batchNumber: b.batch_number, calculationId: c.id, createdAt: c.created_at, sampleId: String(s["sampleId"] ?? ""), mgPerUnit: m, assayPercent: a, oos: typeof s["oos"] === "boolean" ? (s["oos"] as boolean) : null, flags: Array.isArray(s["flags"]) ? (s["flags"] as string[]) : [] });
    }
  }
  return out;
}

export function summarizeBatches(samples: SampleResult[], batches: Batch[]): BatchSummary[] {
  return batches.map((b) => {
    const rows = samples.filter((s) => s.batchId === b.id), v = rows.map((r) => r.assayPercent), n = v.length;
    const mean = n ? v.reduce((x, y) => x + y, 0) / n : null;
    const sd = n > 1 && mean !== null ? Math.sqrt(v.reduce((x, y) => x + (y - mean) ** 2, 0) / (n - 1)) : null;
    return { batchId: b.id, batchNumber: b.batch_number, formulationId: b.formulation_id, calculations: new Set(rows.map((r) => r.calculationId)).size, n, mean, sd,
      rsd: sd !== null && mean ? (sd / mean) * 100 : null, min: n ? Math.min(...v) : null, max: n ? Math.max(...v) : null,
      oosCount: rows.filter((r) => r.oos === true).length, latestAt: rows.map((r) => r.createdAt).sort().at(-1) ?? null };
  });
}
