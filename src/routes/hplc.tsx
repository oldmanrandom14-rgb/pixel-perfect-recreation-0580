import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CartesianGrid, ComposedChart, Line, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropZone, PageTitle, StatusBadge, axisProps, tooltipStyle } from "@/components/lab/ui-bits";
import { computeSamples, hplcCal, hplcStandards } from "@/lib/lab-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/hplc")({
  head: () => seo("HPLC Module", "HPLC assay calculation with calibration curve regression and OOS detection."),
  component: Hplc,
});

function Hplc() {
  const [label, setLabel] = useState(500);
  const [dil, setDil] = useState(1000);
  const samples = useMemo(() => computeSamples(label || 500, dil || 1000), [label, dil]);
  const { slope, intercept, r2 } = hplcCal;
  const line = [70, 130].map((c) => ({ conc: c, fit: slope * c + intercept }));
  const pts = hplcStandards.map((s) => ({ conc: s.conc, area: s.area }));

  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle title="HPLC Assay" sub="Method QC-HPLC-014 · C18 250×4.6 mm · λ 243 nm · Batch B2411" />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Data Import</CardTitle></CardHeader>
            <CardContent>
              <DropZone label="Import CSV/Excel Peak Tables" hint="Drag & drop or click · .csv .xlsx" defaultFile="raw_hplc_batch2411.csv" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Calculation Parameters</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="lc">Label Claim (mg)</Label>
                <Input id="lc" type="number" className="font-mono" value={label} onChange={(e) => setLabel(+e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="df">Dilution Factor</Label>
                <Input id="df" type="number" className="font-mono" value={dil} onChange={(e) => setDil(+e.target.value)} />
              </div>
              <p className="text-xs text-muted-foreground">Acceptance: 95.0 – 105.0 % of label claim (USP).</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="grid gap-6 2xl:grid-cols-[1fr_1.3fr]">
            <Card>
              <CardHeader><CardTitle className="text-base">Standard Injections</CardTitle></CardHeader>
              <CardContent>
                <Table className="zebra">
                  <TableHeader><TableRow><TableHead>ID</TableHead><TableHead className="text-right">Conc. (µg/mL)</TableHead><TableHead className="text-right">Peak Area</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {hplcStandards.map((s) => (
                      <TableRow key={s.id} className="font-mono text-xs">
                        <TableCell>{s.id}</TableCell>
                        <TableCell className="text-right">{s.conc.toFixed(1)}</TableCell>
                        <TableCell className="text-right">{s.area.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">Calibration Curve</CardTitle>
                <div className="text-right font-mono text-xs">
                  <div>y = {slope.toFixed(1)}x + {intercept.toFixed(0)}</div>
                  <div className="text-primary">R² = {r2.toFixed(5)}</div>
                </div>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer>
                  <ComposedChart margin={{ left: 10, right: 10, top: 5, bottom: 12 }}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis dataKey="conc" type="number" domain={[70, 130]} {...axisProps} label={{ value: "Concentration (µg/mL)", position: "insideBottom", offset: -2, fontSize: 11 }} />
                    <YAxis {...axisProps} tickFormatter={(v) => `${(v / 1e6).toFixed(2)}M`} />
                    <Tooltip {...tooltipStyle} formatter={(v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 0 })} />
                    <Line data={line} dataKey="fit" name="Regression" stroke="var(--secondary)" strokeWidth={2} dot={false} strokeDasharray="6 3" />
                    <Scatter data={pts} dataKey="area" name="Peak Area" fill="var(--primary)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Sample Results</CardTitle></CardHeader>
            <CardContent>
              <Table className="zebra">
                <TableHeader><TableRow>
                  <TableHead>Sample ID</TableHead><TableHead className="text-right">Peak Area</TableHead>
                  <TableHead className="text-right">Calc. Conc. (µg/mL)</TableHead><TableHead className="text-right">Assay %</TableHead><TableHead>Status</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {samples.map((s) => (
                    <TableRow key={s.id} className={s.pass ? "" : "bg-destructive-soft/60"}>
                      <TableCell className="font-mono text-xs">{s.id}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{s.area.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono text-xs">{s.conc.toFixed(2)}</TableCell>
                      <TableCell className={`text-right font-mono text-xs font-semibold ${s.pass ? "" : "text-destructive"}`}>{s.assay.toFixed(1)}</TableCell>
                      <TableCell><StatusBadge status={s.pass ? "Pass" : "OOS"} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
