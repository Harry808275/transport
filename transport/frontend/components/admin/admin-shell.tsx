"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  MapPinned,
  Users,
  Bus,
  Route,
  Map,
  TestTube2,
} from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/live-tracking", label: "Live Tracking", icon: Map },
  { href: "/admin/buses", label: "Buses", icon: Bus },
  { href: "/admin/drivers", label: "Drivers", icon: Users },
  { href: "/admin/routes", label: "Routes", icon: Route },
  { href: "/admin/stops", label: "Stops", icon: MapPinned },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/test-tracking", label: "Test Tracking", icon: TestTube2 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = typeof window === "undefined" ? "" : usePathname();

  return (
    <div className="flex min-h-screen bg-[#EEF2FF]">
      <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white/90 px-6 py-8 shadow-sm lg:flex">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Admin</p>
          <p className="text-xl font-semibold text-slate-900">Transit Command</p>
        </div>
        <nav className="mt-8 flex-1 space-y-1 text-sm font-medium">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 transition",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <Button variant="outline" className="justify-between border-slate-200 text-slate-500">
          Logout
          <span>⟶</span>
        </Button>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Admin portal</p>
              <h1 className="text-xl font-semibold text-slate-900">School Transport HQ</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">System Admin</p>
                <p className="text-xs text-slate-500">admin@transport.test</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                SA
              </div>
            </div>
          </div>
          <div className="flex gap-3 border-t border-slate-100 px-6 py-2 text-sm font-medium text-slate-500 lg:hidden">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-3 py-1",
                    isActive ? "bg-primary/10 text-primary" : "hover:text-slate-900"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
