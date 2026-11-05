import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Area, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DropZone, PageTitle, axisProps, tooltipStyle } from "@/components/lab/ui-bits";
import { dissoRows, dissoVesselCount, f2Value, kineticModels, maxCvEarly } from "@/lib/lab-data";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dissolution")({
  head: () => seo("Dissolution Module", "Dissolution profiles, kinetic model fits and f2 similarity analysis."),
  component: Dissolution,
});

const colors = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5", "--chart-6"];

function Dissolution() {
  const best = Math.max(...kineticModels.map((m) => m.r2));
  const warnings = [
    dissoVesselCount < 12 && `Only n = ${dissoVesselCount} units tested; regulatory f2 comparison requires n ≥ 12.`,
    maxCvEarly > 20 && `CV at early time points is ${maxCvEarly.toFixed(1)} % (> 20 %).`,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageTitle title="Dissolution Testing" sub="USP Apparatus 2 · 50 rpm · 900 mL pH 5.8 phosphate buffer · 37 ± 0.5 °C" />
      <DropZone label="Upload dissolution time-point data" hint="Vessel × time matrix · .csv .xlsx" defaultFile="disso_B2411_USP2_50rpm.xlsx" />

      <Card>
        <CardHeader><CardTitle className="text-base">% Dissolved vs Time — Vessels 1–6 (mean ± SD)</CardTitle></CardHeader>
        <CardContent className="h-[380px]">
          <ResponsiveContainer>
            <ComposedChart data={dissoRows} margin={{ left: 0, right: 16, top: 8, bottom: 12 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="t" {...axisProps} type="number" domain={[0, 60]} ticks={[0, 5, 10, 15, 20, 30, 45, 60]} label={{ value: "Time (min)", position: "insideBottom", offset: -2, fontSize: 11 }} />
              <YAxis {...axisProps} domain={[0, 105]} unit="%" />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area dataKey="band" name="± 1 SD" stroke="none" fill="var(--foreground)" fillOpacity={0.08} />
              {colors.map((c, i) => (
                <Line key={c} dataKey={`v${i + 1}`} name={`Vessel ${i + 1}`} stroke={`var(${c})`} strokeWidth={1.25} dot={{ r: 2 }} strokeOpacity={0.75} />
              ))}
              <Line dataKey="mean" name="Mean" stroke="var(--foreground)" strokeWidth={3} dot={{ r: 3.5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Kinetic Model Fits</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {kineticModels.map((m) => (
              <div key={m.name} className={cn("rounded-md border p-3", m.r2 === best && "border-primary bg-accent")}>
                <div className="flex items-center justify-between">
                  <div className="font-medium">{m.name} {m.r2 === best && <span className="ml-2 text-xs text-primary">Best fit</span>}</div>
                  <div className="font-mono text-sm font-semibold">R² {m.r2.toFixed(4)}</div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${m.r2 * 100}%` }} />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-xs text-muted-foreground"><span>{m.eq}</span><span>{m.k}</span></div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Similarity Factor (f2) vs Reference Lot RLD-0921</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3">
              <div className="font-mono text-5xl font-semibold text-primary">{f2Value.toFixed(1)}</div>
              <div className="pb-2 text-sm text-muted-foreground">f2 ≥ 50 indicates similarity</div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm text-success">
              <CheckCircle2 className="h-4 w-4" /> Exploratory numerical comparison only (5–20 min); regulatory validity not established
            </div>
            <div className="mt-4 space-y-2">
              {warnings.map((w) => (
                <div key={w} className="flex gap-2 rounded-md bg-warning-soft p-3 text-sm text-warning">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {w}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Max early-time CV: <span className="font-mono">{maxCvEarly.toFixed(1)} %</span> · FDA SUPAC-IR / EMA CPMP/EWP/QWP/1401/98.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
