"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Map, Route, UserRound, LogOut, History, Bell, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";

const parentLinks = [
  { href: "/parent/home", label: "Dashboard", icon: LayoutDashboard },
  { href: "/parent/live-tracking", label: "Live Tracking", icon: Map },
  { href: "/parent/route", label: "Route Overview", icon: Route },
  { href: "/parent/students", label: "Students", icon: Users },
  { href: "/parent/attendance", label: "Attendance", icon: History },
  { href: "/parent/notifications", label: "Notifications", icon: Bell },
];

type ParentProfile = {
  name?: string | null;
  email?: string | null;
  students?: Array<{ name?: string | null }>;
};

export function ParentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clear);
  const [parent, setParent] = useState<ParentProfile | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("parent");
    if (stored) {
      setParent(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    clearAuth();
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("parent");
    }
    router.push("/parent/login");
  };

  return (
    <div className="flex min-h-screen bg-[#EEF2FF]">
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white/90 px-5 py-8 shadow-sm lg:flex">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Parent</p>
          <p className="text-xl font-semibold text-slate-900">Transit Portal</p>
        </div>
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-primary/10 to-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Signed in as</p>
            <p className="text-lg font-semibold text-slate-900">{parent?.name ?? "Parent"}</p>
            <p className="text-xs text-slate-500">{parent?.email}</p>
            {parent?.students && parent.students.length > 0 && (
              <div className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs font-medium text-slate-600">
                {parent.students.length} {parent.students.length === 1 ? "Student" : "Students"}
              </div>
            )}
          </div>
          <nav className="space-y-1">
            {parentLinks.map((link) => {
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
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Parent portal</p>
              <h1 className="text-xl font-semibold text-slate-900">
                {parent?.students?.[0]?.name ? `${parent.students[0].name}'s Transport` : "Your Transport"}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{parent?.name ?? "Parent"}</p>
                <p className="text-xs text-slate-500">{parent?.email ?? "—"}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                {parent?.name?.[0]?.toUpperCase() ?? "P"}
              </div>
            </div>
          </div>
          <div className="flex gap-3 border-t border-slate-100 px-6 py-2 text-sm font-medium text-slate-500 lg:hidden">
            {parentLinks.map((link) => {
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

