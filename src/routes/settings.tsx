import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PageTitle } from "@/components/lab/ui-bits";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/settings")({
  head: () => seo("Settings", "Laboratory platform preferences and compliance settings."),
  component: Settings,
});

const opts = [
  ["Require e-signature for result approval", true],
  ["Lock raw data after upload", true],
  ["Auto-flag OOS results", true],
  ["Email notifications for OOS events", false],
] as const;

function Settings() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Settings" sub="Compliance and workflow preferences" />
      <Card>
        <CardHeader><CardTitle className="text-base">Data Integrity</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {opts.map(([l, d]) => (
            <div key={l} className="flex items-center justify-between">
              <Label htmlFor={l}>{l}</Label><Switch id={l} defaultChecked={d} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
