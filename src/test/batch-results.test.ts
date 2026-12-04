import { describe, expect, it } from "vitest";
import { batchSamples, summarizeBatches } from "@/lib/batch-results";
import { toCsv } from "@/lib/csv-export";
const batches = [{ id: "b1", batch_number: "B-001", formulation_id: "f" }, { id: "b2", batch_number: "B-002", formulation_id: "f" }];
const files = [{ id: "r1", batch_id: "b1" }], datasets = [{ id: "d1", raw_file_id: "r1" }];
const calcs = [
  { id: "c1", kind: "assay", dataset_id: "d1", created_at: "2026-01-01", result: { samples: [{ sampleId: "S1", mgPerUnit: 99, assayPercent: 99, oos: false, flags: [] }, { sampleId: "S2", mgPerUnit: 101, assayPercent: 101, oos: true, flags: ["Out of specification"] }] } },
  { id: "c0", kind: "calibration", dataset_id: "d1", created_at: "2026-01-01", result: {} },
];
describe("batch results", () => {
  it("groups assay samples under the batch of their original file", () => {
    const s = batchSamples(calcs, datasets, files, batches);
    expect(s.map((x) => x.batchNumber)).toEqual(["B-001", "B-001"]);
    const [b1, b2] = summarizeBatches(s, batches);
    expect(b1!.mean).toBe(100); expect(b1!.sd).toBeCloseTo(Math.SQRT2); expect(b1!.oosCount).toBe(1);
    expect(b2!.n).toBe(0); expect(b2!.mean).toBeNull();
  });
  it("escapes CSV cells", () => {
    expect(toCsv([{ a: 'x,"y"', b: 1 }])).toBe('a,b\r\n"x,""y""",1');
  });
});
