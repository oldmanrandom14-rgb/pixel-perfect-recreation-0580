import { Link, useRouterState } from "@tanstack/react-router";
import { Search, ChevronDown } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { navItems } from "./app-sidebar";
import { useLabSession } from './session';
import { Button } from '@/components/ui/button';

export function AppHeader() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const current = navItems.find((n) => n.url === path)?.title ?? "Page";
  const {user,name,roles,signOut} = useLabSession();
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur">
      <SidebarTrigger />
      <Breadcrumb className="hidden sm:block">
        <BreadcrumbList>
          <BreadcrumbItem>QC Laboratory</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{current}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="relative ml-auto w-full max-w-xs">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search unavailable in Phase 1" disabled className="h-9 pl-8" />
      </div>
      {!user ? <Button asChild variant="outline"><Link to="/auth">Sign in</Link></Button> : <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" className="h-auto gap-2 px-2 py-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{name.slice(0,2).toUpperCase()}</div>
          <div className="hidden text-left leading-tight md:block">
            <div className="max-w-40 truncate text-sm font-medium">{name}</div>
            <div className="text-[11px] text-muted-foreground">{roles.join(', ') || 'Awaiting access'}</div>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>
            {name}
            <div className="text-xs font-normal text-muted-foreground">{roles.join(', ') || 'Awaiting access'}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link to="/projects">Laboratory workspace</Link></DropdownMenuItem>
          {roles.includes('administrator') && <DropdownMenuItem asChild><Link to="/lab-audit">Laboratory audit</Link></DropdownMenuItem>}
          <DropdownMenuItem onClick={()=>void signOut()}>Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>}
    </header>
  );
}
