import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Sparkles, Lock } from "lucide-react";
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { PageTitle, axisProps, tooltipStyle } from "@/components/lab/ui-bits";
import { predictProfile } from "@/lib/lab-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/predictions")({
  head: () => seo("AI/ML Predictions", "Disabled exploratory prediction module; no validated training dataset is available."),
  component: DisabledPredictions,
});
function DisabledPredictions() {
  return <section className="mx-auto max-w-7xl"><PageTitle title="AI/ML Predictions" sub="Disabled · No validated model or training dataset"/><div className="border-y py-10"><Lock className="mb-4 h-8 w-8 text-muted-foreground"/><h2 className="font-semibold">Awaiting validated laboratory data</h2><p className="mt-2 max-w-xl text-sm text-muted-foreground">Predictions are not measured results. Model training, evaluation and uncertainty validation are not implemented.</p></div></section>;
}

function Field({ id, label, unit, value, set, min, max, step }: { id: string; label: string; unit: string; value: number; set: (n: number) => void; min: number; max: number; step: number }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        <div className="flex items-center gap-1.5">
          <Input id={id} type="number" value={value} step={step} min={min} max={max} onChange={(e) => set(Math.min(max, Math.max(min, +e.target.value)))} className="h-8 w-20 font-mono text-right text-xs" />
          <span className="w-8 text-xs text-muted-foreground">{unit}</span>
        </div>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => set(v ?? value)} />
    </div>
  );
}

function Predictions() {
  const [d50, setD50] = useState(45);
  const [poly, setPoly] = useState(3);
  const [force, setForce] = useState(12);
  const { pts, q80 } = useMemo(() => predictProfile(d50, poly, force), [d50, poly, force]);
  const fast = q80 < 15, slow = q80 > 30;
  const advice = fast
    ? `Recommendation: Increase polymer concentration by ${Math.max(1, Math.round((15 - q80) / 2))}% to retard release.`
    : slow
    ? `Recommendation: Reduce compression force or polymer by ~${Math.max(1, Math.round((q80 - 30) / 3))}% to meet Q ≥ 80% at 30 min.`
    : "Profile is within the IR target window (Q80 between 15 and 30 min). No change recommended.";

  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle title="AI/ML Dissolution Prediction" sub="Model DissoNet v4.2 · Gradient-boosted Weibull surrogate · trained on 412 batches" />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader><CardTitle className="text-base">Formulation Input</CardTitle></CardHeader>
          <CardContent className="space-y-7">
            <Field id="d50" label="API Particle Size (D50)" unit="µm" value={d50} set={setD50} min={5} max={150} step={1} />
            <Field id="poly" label="Polymer Concentration" unit="%" value={poly} set={setPoly} min={0} max={10} step={0.5} />
            <Field id="force" label="Compression Force" unit="kN" value={force} set={setForce} min={5} max={30} step={0.5} />
            <div className="rounded-md bg-muted p-3 font-mono text-xs text-muted-foreground">
              Model RMSE 2.8 % · Q² 0.94 · Applicability domain: ✓
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Predicted Dissolution Profile (95% CI)</CardTitle></CardHeader>
            <CardContent className="h-[360px]">
              <ResponsiveContainer>
                <ComposedChart data={pts} margin={{ left: 0, right: 16, top: 8, bottom: 12 }}>
                  <defs>
                    <linearGradient id="ci" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.08} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="t" type="number" domain={[0, 60]} {...axisProps} label={{ value: "Time (min)", position: "insideBottom", offset: -2, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} unit="%" {...axisProps} />
                  <Tooltip {...tooltipStyle} />
                  <ReferenceLine y={80} stroke="var(--warning)" strokeDasharray="4 4" label={{ value: "Q = 80%", fontSize: 11, fill: "var(--warning)", position: "insideTopLeft" }} />
                  <ReferenceLine x={+q80.toFixed(1)} stroke="var(--secondary)" strokeDasharray="4 4" />
                  <Area dataKey="ci" name="95% CI" stroke="none" fill="url(#ci)" />
                  <Line dataKey="mean" name="Predicted mean" stroke="var(--primary)" strokeWidth={3} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="border-primary/40 bg-accent">
            <CardContent className="flex gap-3 p-5">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="text-sm text-accent-foreground">
                <div className="font-semibold">AI Interpretation</div>
                <p className="mt-1">Model predicts Q80 at <span className="font-mono font-semibold">{q80.toFixed(0)} mins</span>{fast ? " — release is faster than target." : slow ? " — release is slower than target." : "."} {advice}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
