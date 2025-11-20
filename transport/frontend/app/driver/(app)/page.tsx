"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Clock, MapPin, Navigation, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LiveMap } from "@/components/maps/live-map";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

const demoRouteStops = [
  { id: 1, name: "Karachi Depot", latitude: 24.8607, longitude: 67.0011, order: 1 },
  { id: 2, name: "Hyderabad Station", latitude: 25.396, longitude: 68.3578, order: 2 },
  { id: 3, name: "Sukkur Hub", latitude: 27.7052, longitude: 68.8574, order: 3 },
  { id: 4, name: "Multan Central", latitude: 29.396, longitude: 71.6833, order: 4 },
  { id: 5, name: "Faisalabad South", latitude: 31.4504, longitude: 73.135, order: 5 },
  { id: 6, name: "Lahore Terminal", latitude: 31.5204, longitude: 74.3587, order: 6 },
];

const timeline = [
  { label: "Departed", value: "Karachi Depot • 06:10 AM" },
  { label: "Check-in", value: "Hyderabad • 08:45 AM" },
  { label: "Break", value: "Sukkur • 11:20 AM" },
  { label: "Next", value: "Multan Central • 02:05 PM" },
  { label: "Destination", value: "Lahore Terminal • 07:40 PM" },
];

type DriverProfile = {
  name?: string | null;
  phone?: string | null;
  bus?: { id: number; bus_number?: string | null };
};

export default function DriverDashboardPage() {
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [driverProfile, setDriverProfile] = useState<DriverProfile | null>(null);
  const [tracking, setTracking] = useState(false);
  const [locationStatus, setLocationStatus] = useState("Tracking idle");
  const watchIdRef = useRef<number | null>(null);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const simulationCursorRef = useRef({ segment: 0, progress: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("driver_profile");
    if (stored) {
      setDriverProfile(JSON.parse(stored));
    }
  }, []);

  const assignedBusId = driverProfile?.bus?.id ?? 1;

  const sendLocation = async (lat: number, lng: number, speed: number) => {
    if (!assignedBusId) {
      setLocationStatus("No assigned bus");
      return;
    }
    try {
      await api.post("/driver/update-location", {
        bus_id: assignedBusId,
        lat,
        lng,
        speed,
      });
      setLocationStatus(
        `Last sent ${lat.toFixed(4)}, ${lng.toFixed(4)} at ${speed} km/h`
      );
    } catch (error: any) {
      setLocationStatus(error?.response?.data?.message ?? "Failed to send location");
    }
  };

  const startSimulation = () => {
    simulationCursorRef.current = { segment: 0, progress: 0 };
    simulationIntervalRef.current = setInterval(() => {
      const cursor = simulationCursorRef.current;
      const current = demoRouteStops[cursor.segment];
      const next = demoRouteStops[(cursor.segment + 1) % demoRouteStops.length];
      cursor.progress += 0.1;
      if (cursor.progress >= 1) {
        cursor.segment = (cursor.segment + 1) % demoRouteStops.length;
        cursor.progress = 0;
      }
      const lat =
        current.latitude + (next.latitude - current.latitude) * cursor.progress;
      const lng =
        current.longitude + (next.longitude - current.longitude) * cursor.progress;
      const speed = 60 + Math.round(Math.random() * 20);
      void sendLocation(lat, lng, speed);
    }, 5000);
  };

  const startLocationSharing = () => {
    if (tracking) return;
    if (!assignedBusId) {
      setActionMessage("No bus assigned to this driver");
      return;
    }
    setTracking(true);
    setLocationStatus("Connecting to GPS…");
    if (typeof navigator !== "undefined" && "geolocation" in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const speedKmh =
            position.coords.speed !== null
              ? Math.max(0, Math.round((position.coords.speed ?? 0) * 3.6))
              : 0;
          void sendLocation(position.coords.latitude, position.coords.longitude, speedKmh);
        },
        () => {
          setLocationStatus("GPS unavailable – using route simulator.");
          startSimulation();
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );
    } else {
      setLocationStatus("Browser GPS unavailable – using simulator.");
      startSimulation();
    }
  };

  const stopLocationSharing = () => {
    setTracking(false);
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    setLocationStatus("Tracking idle");
  };

  useEffect(() => {
    return () => {
      stopLocationSharing();
    };
  }, []);

  const triggerDriverAction = async (path: string, success: string) => {
    try {
      setActionMessage("Sending…");
      await api.post(path);
      setActionMessage(success);
      if (path === "/driver/start-trip") {
        startLocationSharing();
      }
      if (path === "/driver/end-trip") {
        stopLocationSharing();
      }
    } catch (error: any) {
      setActionMessage(error?.response?.data?.message ?? "Action failed");
    }
  };

  const stats = [
    { label: "Tracking", value: tracking ? "Live" : "Paused", icon: Activity },
    { label: "Next stop ETA", value: "24 mins", icon: Clock },
    { label: "Next stop", value: "Multan Central", icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card className="driver-card border-none bg-gradient-to-br from-[#f5f7ff] to-white">
          <CardHeader className="pb-4">
            <p className="text-xs uppercase tracking-[0.45em] text-slate-400">
              Current assignment
            </p>
            <CardTitle className="text-2xl text-slate-900">
              Karachi → Lahore express
            </CardTitle>
            <p className="text-sm text-slate-500">
              Route KHI-LHE · 1,210 km · 8 scheduled stops
            </p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/70 bg-white/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                      <Icon className="h-3.5 w-3.5 text-primary" />
                      {stat.label}
                    </div>
                    <p className="text-lg font-semibold text-slate-900">{stat.value}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        <Card className="driver-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Action center</CardTitle>
            <p className="text-xs text-slate-500">Send updates to dispatch instantly.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full justify-between"
              onClick={() => triggerDriverAction("/driver/start-trip", "Trip started")}
            >
              Start trip
              <Navigation className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-between border border-slate-200"
              onClick={() => triggerDriverAction("/driver/end-trip", "Trip completed")}
            >
              Complete trip
              <ShieldCheck className="h-4 w-4 text-primary" />
            </Button>
            <Button
              variant="outline"
              className="w-full justify-between border border-red-200 text-red-600 hover:bg-red-50"
              onClick={() => triggerDriverAction("/driver/sos", "SOS dispatched")}
            >
              Send SOS
              <span className="text-xs font-semibold">SOS</span>
            </Button>
            {actionMessage && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {actionMessage}
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Card className="driver-card p-0">
          <div className="h-[360px] overflow-hidden rounded-3xl p-4">
            <LiveMap
              busId={assignedBusId}
              initial={{
                lat: demoRouteStops[0].latitude,
                lng: demoRouteStops[0].longitude,
              }}
              routeStops={demoRouteStops}
              showETA
            />
          </div>
        </Card>
        <Card className="driver-card">
          <CardHeader className="pb-4">
            <CardTitle>Route timeline</CardTitle>
            <p className="text-xs text-slate-500">Tap a stop to confirm arrivals.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {timeline.map((item, index) => (
              <div key={item.label} className="flex items-start gap-3">
                <div className="relative flex flex-col items-center">
                  <span
                    className={cn(
                      "h-8 w-8 rounded-full border-2",
                      index < 3 ? "border-primary bg-primary/10 text-primary" : "border-slate-200 text-slate-400"
                    )}
                  >
                    <MapPin className="mx-auto mt-1.5 h-4 w-4" />
                  </span>
                  {index < timeline.length - 1 && <span className="mt-1 h-10 w-px bg-slate-200" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.value}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="driver-card">
        <CardHeader>
          <CardTitle>Live tracking</CardTitle>
          <p className="text-xs text-slate-500">
            Start sharing GPS to keep the control room updated every few seconds.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <Button onClick={startLocationSharing} disabled={tracking}>
            {tracking ? "Tracking active" : "Start sharing location"}
          </Button>
          <Button variant="outline" onClick={stopLocationSharing} disabled={!tracking}>
            Stop sharing
          </Button>
          <p className="text-xs text-slate-500">{locationStatus}</p>
        </CardContent>
      </Card>
    </div>
  );
}

