"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Compass, MapPin, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LiveMap } from "@/components/maps/live-map";

type RouteStop = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  order: number;
};

type LiveBus = {
  id: number;
  bus_number: string;
  status: string;
  current_lat: number | null;
  current_lng: number | null;
  updated_at: string;
  driver?: { name?: string | null };
  route?: { name?: string | null; stops?: RouteStop[] };
};

export default function AdminDashboardPage() {
  const [buses, setBuses] = useState<LiveBus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchLiveBuses = async () => {
      try {
        const { data } = await api.get("/admin/buses/live");
        if (!mounted) return;
        setBuses(Array.isArray(data) ? data : []);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchLiveBuses();
    const interval = setInterval(fetchLiveBuses, 20000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const stats = useMemo(() => {
    const active = buses.filter((bus) => bus.status !== "idle").length;
    return [
      { label: "Total buses", value: buses.length.toString(), icon: Compass },
      { label: "Active trips", value: active.toString(), icon: Activity },
      { label: "Alerts", value: "0", icon: ShieldAlert },
      { label: "Cities covered", value: "3", icon: MapPin },
    ];
  }, [buses]);

  const primaryBus = buses[0];

  return (
    <AdminShell>
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="driver-card border-none bg-white/90">
                <CardContent className="flex items-center justify-between py-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">{stat.label}</p>
                    <p className="text-2xl font-semibold text-slate-900">{loading ? "–" : stat.value}</p>
                  </div>
                  <span className="rounded-2xl bg-primary/10 p-3 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <Card className="driver-card overflow-hidden border-none bg-white">
            <CardHeader className="pb-4">
              <CardTitle>Fleet heatmap</CardTitle>
              <p className="text-sm text-slate-500">Live MapTiler satellite view of the selected bus.</p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[380px] w-full overflow-hidden rounded-3xl p-3">
                {primaryBus ? (
                  <LiveMap
                    busId={primaryBus.id}
                    initial={
                      primaryBus.current_lat && primaryBus.current_lng
                        ? { lat: primaryBus.current_lat, lng: primaryBus.current_lng }
                        : undefined
                    }
                    routeStops={primaryBus.route?.stops}
                    showETA
                  />
                ) : (
                  <div className="flex h-full items-center justify-center rounded-3xl border border-dashed border-slate-200 text-sm text-slate-500">
                    {loading ? "Loading buses..." : "Assign a bus to see the live map."}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="driver-card border-none bg-white">
            <CardHeader className="pb-4">
              <CardTitle>Dispatch queue</CardTitle>
              <p className="text-sm text-slate-500">Fast overview of current assignments.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {buses.slice(0, 4).map((bus) => (
                <div key={bus.id} className="rounded-2xl border border-slate-100 px-4 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <p className="font-semibold text-slate-900">{bus.bus_number}</p>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      {bus.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{bus.driver?.name ?? "Unassigned driver"}</p>
                  <p className="text-xs text-slate-400">Updated {new Date(bus.updated_at).toLocaleTimeString()}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </AdminShell>
  );
}

