import { Link, useRouterState } from "@tanstack/react-router";
import { MODULES } from "@/lib/analyses/registry";
import { MessageSquareText, SlidersHorizontal, LayoutDashboard, Activity, Beaker, Atom, BrainCircuit, ShieldCheck, Settings, FlaskConical, Folder, Layers, Upload } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter,
} from "@/components/ui/sidebar";

export const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Projects", url: "/projects", icon: Folder },
  { title: "Formulations", url: "/formulations", icon: FlaskConical },
  { title: "Batches", url: "/batches", icon: Layers },
  { title: "Batch Comparison", url: "/batch-compare", icon: Layers },
  { title: "Original Files", url: "/imports", icon: Upload },
  { title: "HPLC Laboratory", url: "/hplc-lab", icon: Activity },
  { title: "HPLC Demonstration", url: "/hplc", icon: Activity },
  { title: "Dissolution Module", url: "/dissolution", icon: Beaker },
  { title: "3D Molecular Viewer", url: "/molecular", icon: Atom },
  { title: "AI/ML Predictions", url: "/predictions", icon: BrainCircuit },
  { title: "Audit & Data Integrity", url: "/audit", icon: ShieldCheck },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div className="leading-tight group-data-[collapsible=icon]:hidden">
            <div className="text-sm font-semibold text-sidebar-accent-foreground">PharmaLIMS AI</div>
            <div className="text-[11px] text-sidebar-foreground/70">QC Laboratory · Site 01</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={path === item.url} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Analysis tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MODULES.map((m) => (
                <SidebarMenuItem key={m.id}>
                  <SidebarMenuButton asChild isActive={path === `/analyses/${m.id}`} tooltip={m.name}>
                    <Link to="/analyses/$moduleId" params={{ moduleId: m.id }}><m.icon className="h-4 w-4" /><span>{m.name}</span></Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem><SidebarMenuButton asChild isActive={path === "/assistant"} tooltip="AI Assistant"><Link to="/assistant"><MessageSquareText className="h-4 w-4" /><span>AI Assistant</span></Link></SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem><SidebarMenuButton asChild isActive={path === "/ai-settings"} tooltip="AI Model Connection"><Link to="/ai-settings"><SlidersHorizontal className="h-4 w-4" /><span>AI Model Connection</span></Link></SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="px-2 pb-2 text-[11px] text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
          Internal research · Not validated
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
