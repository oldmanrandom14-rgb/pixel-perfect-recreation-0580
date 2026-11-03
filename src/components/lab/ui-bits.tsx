import { useRef, useState, type ReactNode } from "react";
import { UploadCloud, FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    ["Pass", "Verified", "Signed"].includes(status) ? "bg-success-soft text-success"
    : ["OOS", "Rejected"].includes(status) ? "bg-destructive-soft text-destructive"
    : "bg-warning-soft text-warning";
  return <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-semibold", tone)}>{status}</span>;
}

export function DropZone({ label, hint, defaultFile }: { label: string; hint: string; defaultFile?: string }) {
  const [file, setFile] = useState<string | undefined>(defaultFile);
  const [over, setOver] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) setFile(f.name); }}
      className={cn(
        "cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors",
        over ? "border-primary bg-accent" : "border-border hover:border-primary/60 hover:bg-muted/50",
      )}
    >
      <input ref={ref} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f.name); }} />
      <UploadCloud className="mx-auto h-8 w-8 text-primary" />
      <div className="mt-2 text-sm font-medium">{label}</div>
      <div className="text-xs text-muted-foreground">{hint}</div>
      {file && (
        <div className="mt-3 inline-flex items-center gap-2 rounded-md bg-accent px-2.5 py-1 font-mono text-xs text-accent-foreground">
          <FileSpreadsheet className="h-3.5 w-3.5" /> {file}
        </div>
      )}
    </div>
  );
}

export const tooltipStyle = {
  contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, boxShadow: "0 4px 16px -6px color-mix(in oklab, var(--foreground) 20%, transparent)" },
  labelStyle: { color: "var(--muted-foreground)", fontWeight: 600 },
};
export const axisProps = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false };
