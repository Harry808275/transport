"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Map, Route, UserRound, LogOut, History } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";

const driverLinks = [
  { href: "/driver", label: "Dashboard", icon: LayoutDashboard },
  { href: "/driver/route", label: "Route", icon: Route },
  { href: "/driver/trips", label: "Trips", icon: History },
  { href: "/driver/profile", label: "Profile", icon: UserRound },
];

type DriverProfile = {
  name?: string | null;
  phone?: string | null;
  bus?: { bus_number?: string | null };
};

export function DriverShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clear);
  const [driver, setDriver] = useState<DriverProfile | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("driver_profile");
    if (stored) {
      setDriver(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    clearAuth();
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("driver_profile");
    }
    router.push("/driver/login");
  };

  return (
    <div className="flex min-h-screen bg-[#EEF2FF]">
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white/90 px-5 py-8 shadow-sm lg:flex">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Driver</p>
          <p className="text-xl font-semibold text-slate-900">Transit Console</p>
        </div>
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-primary/10 to-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Signed in as</p>
            <p className="text-lg font-semibold text-slate-900">{driver?.name ?? "Driver"}</p>
            <p className="text-xs text-slate-500">{driver?.phone}</p>
            <div className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs font-medium text-slate-600">
              Bus {driver?.bus?.bus_number ?? "—"}
            </div>
          </div>
          <nav className="space-y-1">
            {driverLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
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
        </div>
        <Button onClick={handleLogout} variant="ghost" className="mt-auto flex items-center justify-between text-slate-500">
          <span>Sign out</span>
          <LogOut className="h-4 w-4" />
        </Button>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Driver portal</p>
              <h1 className="text-xl font-semibold text-slate-900">
                {driver?.bus?.bus_number ? `Bus ${driver.bus.bus_number}` : "Your assignments"}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{driver?.name ?? "Driver"}</p>
                <p className="text-xs text-slate-500">{driver?.phone ?? "—"}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                {driver?.name?.[0]?.toUpperCase() ?? "D"}
              </div>
            </div>
          </div>
          <div className="flex gap-3 border-t border-slate-100 px-6 py-2 text-sm font-medium text-slate-500 lg:hidden">
            {driverLinks.map((link) => {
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
        <main className="flex-1 bg-[#EEF2FF] px-4 py-6 md:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}

