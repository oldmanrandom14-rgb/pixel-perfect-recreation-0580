import { createFileRoute, Link } from "@tanstack/react-router";
import { Layers, FlaskRound, AlertTriangle, Server, Upload, Calculator, Activity, Beaker, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTitle } from "@/components/lab/ui-bits";
import { activity, PRODUCT } from "@/lib/lab-data";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => seo("Dashboard", "Laboratory overview: batches analyzed, experiments, OOS flags and system uptime."),
  component: Dashboard,
});

const kpis = [
  { label: "Total Batches Analyzed", value: "1,284", delta: "+38 this month", icon: Layers, tone: "text-primary bg-accent" },
  { label: "In-Progress Experiments", value: "17", delta: "6 HPLC · 11 Dissolution", icon: FlaskRound, tone: "text-secondary bg-muted" },
  { label: "OOS Flags", value: "3", delta: "1 open investigation", icon: AlertTriangle, tone: "text-destructive bg-destructive-soft" },
  { label: "System Uptime", value: "99.98%", delta: "Last 90 days", icon: Server, tone: "text-success bg-success-soft" },
];

const icons = { upload: Upload, calc: Calculator, oos: AlertTriangle } as const;

function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle title="Laboratory Dashboard" sub={`Active product: ${PRODUCT} · Batch B2411`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{k.label}</div>
                <div className="mt-2 text-3xl font-semibold tabular-nums">{k.value}</div>
                <div className="mt-1 text-xs text-muted-foreground">{k.delta}</div>
              </div>
              <div className={cn("rounded-md p-2", k.tone)}><k.icon className="h-5 w-5" /></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
        <CardContent>
          <ol className="relative space-y-4 border-l pl-6">
            {activity.map((a, i) => {
              const Icon = icons[a.type as keyof typeof icons];
              return (
                <li key={i} className="relative">
                  <span className={cn("absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full border bg-card",
                    a.type === "oos" ? "text-destructive" : a.type === "calc" ? "text-secondary" : "text-primary")}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-sm">{a.text}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground"><span className="font-mono">{a.time}</span> · {a.user}</div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Start a new workflow</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { to: "/hplc" as const, icon: Activity, title: "New HPLC Assay", text: "Import peak tables, build calibration and calculate assay % LC." },
          { to: "/dissolution" as const, icon: Beaker, title: "New Dissolution Test", text: "USP Apparatus 2 profiles, kinetic model fitting and f2 comparison." },
        ].map((w) => (
          <Link key={w.to} to={w.to} className="group">
            <Card className="h-full transition-shadow group-hover:shadow-md group-hover:border-primary/50">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-lg bg-accent p-3 text-primary"><w.icon className="h-6 w-6" /></div>
                <div className="flex-1">
                  <div className="font-semibold">{w.title}</div>
                  <div className="text-sm text-muted-foreground">{w.text}</div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
