import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, RefreshCcw, Pause } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PageTitle } from "@/components/lab/ui-bits";
import { atoms, bonds, type Atom } from "@/lib/lab-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/molecular")({
  head: () => seo("3D Molecular Viewer", "Interactive 3D structure of paracetamol with molecular properties."),
  component: Molecular,
});

type Rep = "wire" | "stick" | "ball";
const elColor: Record<Atom["el"], string> = { C: "--viewer-foreground", N: "--secondary", O: "--destructive", H: "--muted-foreground" };
const elR = { C: 0.38, N: 0.36, O: 0.35, H: 0.22 };

function Molecular() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [spin, setSpin] = useState(true);
  const [rep, setRep] = useState<Rep>("ball");
  const st = useRef({ ry: 0.6, rx: 0.3, zoom: 1, drag: null as null | { x: number; y: number } });

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const css = getComputedStyle(document.documentElement);
    const col = (v: string) => css.getPropertyValue(v).trim();
    const cx = atoms.reduce((a, b) => a + b.x, 0) / atoms.length;
    const cy = atoms.reduce((a, b) => a + b.y, 0) / atoms.length;
    let raf = 0;
    const draw = () => {
      const s = st.current;
      if (spin && !s.drag) s.ry += 0.008;
      const dpr = window.devicePixelRatio || 1;
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w, h) / 11 * s.zoom;
      const P = atoms.map((a) => {
        const x = a.x - cx, y = a.y - cy, z = a.z;
        const x1 = x * Math.cos(s.ry) + z * Math.sin(s.ry);
        const z1 = -x * Math.sin(s.ry) + z * Math.cos(s.ry);
        const y1 = y * Math.cos(s.rx) - z1 * Math.sin(s.rx);
        const z2 = y * Math.sin(s.rx) + z1 * Math.cos(s.rx);
        const p = 8 / (8 + z2);
        return { sx: w / 2 + x1 * scale * p, sy: h / 2 - y1 * scale * p, z: z2, p, el: a.el };
      });
      const items: { z: number; f: () => void }[] = [];
      bonds.forEach(([i, j, order]) => {
        const a = P[i]!, b = P[j]!;
        items.push({ z: (a.z + b.z) / 2 + 0.01, f: () => {
          ctx.lineCap = "round";
          const lw = rep === "wire" ? 1.5 : rep === "stick" ? 9 : 5;
          const dx = b.sy - a.sy, dy = a.sx - b.sx, len = Math.hypot(dx, dy) || 1;
          const offs = order === 2 && rep !== "stick" ? [-3, 3] : [0];
          offs.forEach((o) => {
            const ox = (dx / len) * o, oy = (dy / len) * o;
            const mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2;
            ctx.lineWidth = lw * (order === 2 && rep !== "stick" ? 0.6 : 1);
            ctx.strokeStyle = col(elColor[a.el]); ctx.beginPath(); ctx.moveTo(a.sx + ox, a.sy + oy); ctx.lineTo(mx + ox, my + oy); ctx.stroke();
            ctx.strokeStyle = col(elColor[b.el]); ctx.beginPath(); ctx.moveTo(mx + ox, my + oy); ctx.lineTo(b.sx + ox, b.sy + oy); ctx.stroke();
          });
        } });
      });
      if (rep === "ball") P.forEach((a) => items.push({ z: a.z, f: () => {
        const r = elR[a.el] * scale * a.p;
        const g = ctx.createRadialGradient(a.sx - r / 3, a.sy - r / 3, r / 6, a.sx, a.sy, r);
        g.addColorStop(0, col("--card")); g.addColorStop(0.35, col(elColor[a.el])); g.addColorStop(1, col("--viewer"));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.sx, a.sy, r, 0, Math.PI * 2); ctx.fill();
      } }));
      items.sort((a, b) => b.z - a.z).forEach((i) => i.f());
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [spin, rep]);

  const s = st.current;
  const props = [
    ["IUPAC", "N-(4-hydroxyphenyl)acetamide"], ["Formula", "C₈H₉NO₂"], ["Molecular Weight", "151.165 g/mol"],
    ["LogP", "0.46"], ["TPSA", "49.33 Å²"], ["H-bond donors / acceptors", "2 / 2"], ["pKa", "9.38"], ["CAS", "103-90-2"],
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle title="3D Molecular Viewer" sub="Paracetamol (Acetaminophen) · PubChem CID 1983" />
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="relative min-h-[560px] overflow-hidden rounded-xl border bg-viewer">
          <canvas
            ref={canvas}
            className="h-full min-h-[560px] w-full cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => { s.drag = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (!s.drag) return; s.ry += (e.clientX - s.drag.x) * 0.01; s.rx += (e.clientY - s.drag.y) * 0.01; s.drag = { x: e.clientX, y: e.clientY }; }}
            onPointerUp={() => (s.drag = null)}
            onWheel={(e) => { s.zoom = Math.min(3, Math.max(0.4, s.zoom - e.deltaY * 0.001)); }}
          />
          <div className="pointer-events-none absolute left-4 top-4 font-mono text-xs text-viewer-foreground/70">
            C₈H₉NO₂ · drag to rotate · scroll to zoom
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 flex gap-3 text-xs text-viewer-foreground/80">
            {(["C", "N", "O", "H"] as const).map((e) => (
              <span key={e} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: `var(${elColor[e]})` }} />{e}</span>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Viewer Controls</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button variant={spin ? "default" : "outline"} size="sm" onClick={() => setSpin(!spin)}>
                  {spin ? <Pause className="h-4 w-4" /> : <RotateCw className="h-4 w-4" />} {spin ? "Stop" : "Spin"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { s.ry = 0.6; s.rx = 0.3; s.zoom = 1; }}><RefreshCcw className="h-4 w-4" /> Reset</Button>
                <Button variant="outline" size="sm" onClick={() => (s.zoom = Math.min(3, s.zoom + 0.2))}><ZoomIn className="h-4 w-4" /> Zoom in</Button>
                <Button variant="outline" size="sm" onClick={() => (s.zoom = Math.max(0.4, s.zoom - 0.2))}><ZoomOut className="h-4 w-4" /> Zoom out</Button>
              </div>
              <div>
                <div className="mb-2 text-xs font-medium text-muted-foreground">Representation</div>
                <ToggleGroup type="single" value={rep} onValueChange={(v) => v && setRep(v as Rep)} variant="outline" className="w-full">
                  <ToggleGroupItem value="wire" className="flex-1 text-xs">Wireframe</ToggleGroupItem>
                  <ToggleGroupItem value="stick" className="flex-1 text-xs">Stick</ToggleGroupItem>
                  <ToggleGroupItem value="ball" className="flex-1 text-xs">Ball & Stick</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Molecular Properties</CardTitle></CardHeader>
            <CardContent>
              <dl className="divide-y text-sm">
                {props.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2">
                    <dt className="text-muted-foreground">{k}</dt><dd className="text-right font-mono text-xs">{v}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
