"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, MapPin, Clock } from "lucide-react";
import api from "@/lib/api";
import { AdminShell } from "@/components/admin/admin-shell";
import { LiveMap } from "@/components/maps/live-map";
import { LiveBusList } from "@/components/admin/live-bus-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

export default function AdminLiveTrackingPage() {
  const [buses, setBuses] = useState<LiveBus[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedBus = useMemo(
    () => buses.find((bus) => bus.id === selectedId) ?? null,
    [buses, selectedId]
  );

  useEffect(() => {
    let mounted = true;

    const fetchLiveBuses = async () => {
      try {
        const { data } = await api.get("/admin/buses/live");
        if (!mounted) return;
        setError(null);
        setBuses(Array.isArray(data) ? data : []);
        setSelectedId((prev) => prev ?? (Array.isArray(data) && data[0]?.id ? data[0].id : null));
      } catch (error: any) {
        console.error("Failed to load live buses", error);
        if (!mounted) return;
        if (error.code === "ERR_NETWORK" || error.message?.includes("Network Error")) {
          setError("Cannot connect to backend. Make sure Laravel server is running on http://127.0.0.1:8000");
        } else {
          setError(error?.response?.data?.message || "Failed to load buses");
        }
        setBuses([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchLiveBuses();
    const interval = setInterval(fetchLiveBuses, 15000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Card className="driver-card border-none bg-white">
            <CardHeader>
              <CardTitle>Fleet overview</CardTitle>
              <p className="text-sm text-slate-500">Select a bus to focus the map.</p>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-slate-500">Loading buses...</p>
              ) : (
                <LiveBusList buses={buses} selectedId={selectedId} onSelect={setSelectedId} />
              )}
            </CardContent>
          </Card>

          <div className="space-y-5">
            {selectedBus ? (
              <>
                <Card className="driver-card border-none bg-white">
                  <CardHeader className="pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
                        {selectedBus.status.replace("_", " ")}
                      </p>
                        <CardTitle className="text-2xl">{selectedBus.bus_number}</CardTitle>
                        <p className="text-sm text-slate-500">
                          Driver: {selectedBus.driver?.name ?? "Unassigned"}
                      </p>
                    </div>
                      <div className="flex gap-3">
                        <div className="rounded-2xl border border-slate-100 px-4 py-2 text-xs text-slate-500">
                          <p className="font-semibold text-slate-900">
                        {selectedBus.current_lat && selectedBus.current_lng
                          ? `${selectedBus.current_lat.toFixed(4)}, ${selectedBus.current_lng.toFixed(4)}`
                          : "Awaiting signal"}
                          </p>
                          <p>Coordinates</p>
                        </div>
                        <div className="rounded-2xl border border-slate-100 px-4 py-2 text-xs text-slate-500">
                          <p className="font-semibold text-slate-900">
                            {new Date(selectedBus.updated_at).toLocaleTimeString()}
                          </p>
                          <p>Last update</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl border border-slate-100 px-3 py-2 text-xs text-slate-500">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Activity className="h-3.5 w-3.5" />
                          Status
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {selectedBus.status.replace("_", " ")}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-100 px-3 py-2 text-xs text-slate-500">
                        <div className="flex items-center gap-2 text-slate-400">
                          <MapPin className="h-3.5 w-3.5" />
                        Route
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                        {selectedBus.route?.name ?? "Not assigned"}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-100 px-3 py-2 text-xs text-slate-500">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Clock className="h-3.5 w-3.5" />
                          Refresh
                        </div>
                        <p className="text-sm font-semibold text-slate-900">15s auto</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[360px] overflow-hidden rounded-3xl">
                <LiveMap
                  busId={selectedBus.id}
                  initial={
                    selectedBus.current_lat && selectedBus.current_lng
                      ? {
                          lat: selectedBus.current_lat,
                          lng: selectedBus.current_lng,
                        }
                      : undefined
                  }
                        routeStops={selectedBus.route?.stops}
                        showETA
                      />
                    </div>
                  </CardContent>
                </Card>

                {selectedBus.route?.stops && selectedBus.route.stops.length > 0 && (
                  <Card className="driver-card border-none bg-white">
                    <CardHeader className="pb-4">
                      <CardTitle>Route overview</CardTitle>
                      <p className="text-sm text-slate-500">
                        {selectedBus.route.stops.length} scheduled stops · tap to inspect.
                      </p>
                    </CardHeader>
                    <CardContent className="max-h-64 space-y-3 overflow-y-auto">
                      {selectedBus.route.stops
                        .slice()
                        .sort((a, b) => a.order - b.order)
                        .map((stop, index, arr) => (
                          <div
                            key={stop.id}
                            className="rounded-2xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-slate-900">
                                  Stop {stop.order}: {stop.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                                </p>
                              </div>
                              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500">
                                {index === 0 ? "Start" : index === arr.length - 1 ? "End" : "Stop"}
                              </span>
                            </div>
                          </div>
                        ))}
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card className="driver-card border-dashed text-center text-sm text-slate-500">
                <CardContent className="py-16">Select a bus from the left to see its live position.</CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

