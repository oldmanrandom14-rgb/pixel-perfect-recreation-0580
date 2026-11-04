import { createFileRoute } from '@tanstack/react-router';
import { queryOptions,useSuspenseQuery } from '@tanstack/react-query';
import { getAudit } from '@/lib/lab.functions';
import { seo } from '@/lib/seo';
import { PageTitle } from '@/components/lab/ui-bits';
import { Table,TableHeader,TableRow,TableHead,TableBody,TableCell } from '@/components/ui/table';
const auditQuery=queryOptions({queryKey:['lab-audit'],queryFn:()=>getAudit()});
export const Route=createFileRoute('/_authenticated/lab-audit')({head:()=>seo('Laboratory Audit','Append-only laboratory record creation audit for administrators.'),loader:({context})=>context.queryClient.ensureQueryData(auditQuery),component:Audit});
function Audit(){const {data}=useSuspenseQuery(auditQuery);return <section className="mx-auto max-w-7xl"><PageTitle title="Laboratory Audit" sub="Append-only · UTC · Latest 200 events"/><Table><TableHeader><TableRow><TableHead>Timestamp (UTC)</TableHead><TableHead>User ID</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>Record</TableHead></TableRow></TableHeader><TableBody>{data.map(r=><TableRow key={r.id}><TableCell>{new Date(r.timestamp).toISOString()}</TableCell><TableCell className="font-mono text-xs">{r.user_id}</TableCell><TableCell>{r.action}</TableCell><TableCell>{r.entity_type}</TableCell><TableCell className="font-mono text-xs">{r.entity_id}</TableCell></TableRow>)}</TableBody></Table>{!data.length&&<p className="py-8 text-muted-foreground">No laboratory events yet.</p>}</section>;}