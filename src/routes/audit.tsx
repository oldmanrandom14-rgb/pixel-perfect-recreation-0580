import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageTitle, StatusBadge } from "@/components/lab/ui-bits";
import { auditTrail } from "@/lib/lab-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/audit")({
  head: () => seo("Demonstration Audit", "Illustrative audit records, not the live laboratory ledger."),
  component: Audit,
});

function Audit() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle
        title="Demonstration Audit Records"
        sub="Illustrative events and hashes · Live laboratory audit is available to administrators through the account menu"
        right={<span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Read-only</span>}
      />
      <Card>
        <CardHeader><CardTitle className="text-base">System Audit Log</CardTitle></CardHeader>
        <CardContent>
          <Table className="zebra">
            <TableHeader><TableRow>
              <TableHead>Timestamp</TableHead><TableHead>User</TableHead><TableHead>Action</TableHead>
              <TableHead>Original File Hash (SHA-256)</TableHead><TableHead>Calc. Version</TableHead><TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {auditTrail.map((r) => (
                <TableRow key={r.ts} className="select-text">
                  <TableCell className="whitespace-nowrap font-mono text-xs">{r.ts}</TableCell>
                  <TableCell className="font-mono text-xs">{r.user}</TableCell>
                  <TableCell className="text-sm">{r.action}</TableCell>
                  <TableCell className="max-w-[220px] truncate font-mono text-xs text-muted-foreground" title={r.hash}>{r.hash}</TableCell>
                  <TableCell className="font-mono text-xs">{r.ver}</TableCell>
                  <TableCell><StatusBadge status={r.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
