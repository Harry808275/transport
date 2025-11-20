"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, User, Bus } from "lucide-react";
import { LiveMap } from "@/components/maps/live-map";

type RouteData = {
  student: {
    id: number;
    name: string;
    class: string;
    stop_id: number;
  };
  route: {
    id: number;
    name: string;
    bus_id: number;
  };
  stops: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    order: number;
  }>;
  driver: {
    name: string;
    phone: string;
    license_no: string;
  } | null;
};

export default function ParentRoutePage() {
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [busLocation, setBusLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<number | null>(null);

  useEffect(() => {
    const parent = JSON.parse(localStorage.getItem("parent") ?? "{}");
    const student = parent?.students?.[0];
    if (!student) {
      setLoading(false);
      return;
    }
    setStudentId(student.id);

    const loadData = async () => {
      try {
        const routeRes = await api.get(`/parent/route/${student.id}`);
        setRouteData(routeRes.data);
        if (routeRes.data.route?.bus_id) {
          const busRes = await api.get(`/parent/bus-location/${routeRes.data.route.bus_id}`);
          setBusLocation(busRes.data);
        }
      } catch (err) {
        console.error("Failed to load route data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary mx-auto"></div>
          <p className="text-slate-600">Loading route information...</p>
        </div>
      </div>
    );
  }

  if (!routeData) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-lg font-medium text-slate-900">No route assigned</p>
          <p className="mt-2 text-sm text-slate-600">
            Please contact the school administration to assign a route
          </p>
        </Card>
      </div>
    );
  }

  const studentStop = routeData.stops.find((stop) => stop.id === routeData.student.stop_id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Route Overview</h1>
        <p className="mt-1 text-slate-600">Complete route details and driver information</p>
      </div>

      {/* Route Info Card */}
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-3">
          <Bus className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{routeData.route.name}</h2>
            <p className="text-sm text-slate-600">Bus #{routeData.route.bus_id}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Student</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {routeData.student.name} - {routeData.student.class}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Pickup Stop</p>
            <p className="mt-1 text-sm font-medium text-slate-900">{studentStop?.name || "Not assigned"}</p>
          </div>
        </div>
      </Card>

      {/* Driver Info Card */}
      {routeData.driver && (
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <User className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-slate-900">Driver Information</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Name</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{routeData.driver.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Phone</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-sm font-medium text-slate-900">{routeData.driver.phone}</p>
                <a
                  href={`tel:${routeData.driver.phone}`}
                  className="rounded-lg bg-primary/10 p-1.5 text-primary transition hover:bg-primary/20"
                >
                  <Phone className="h-4 w-4" />
                </a>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">License Number</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{routeData.driver.license_no}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Route Map */}
      {busLocation && routeData.stops.length > 0 && (
        <Card className="p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Route Map</h3>
          <div className="h-[500px] w-full rounded-lg overflow-hidden">
            <LiveMap
              busId={busLocation.bus_id}
              initial={{
                lat: busLocation.lat || routeData.stops[0].latitude,
                lng: busLocation.lng || routeData.stops[0].longitude,
              }}
              routeStops={routeData.stops.map((stop) => ({
                id: stop.id,
                name: stop.name,
                latitude: stop.latitude,
                longitude: stop.longitude,
                order: stop.order,
              }))}
              highlightStopId={studentStop?.id}
              showETA={true}
            />
          </div>
        </Card>
      )}

      {/* Stops List */}
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">Route Stops</h3>
        <div className="space-y-3">
          {routeData.stops
            .sort((a, b) => a.order - b.order)
            .map((stop, index) => (
              <div
                key={stop.id}
                className={`flex items-center gap-4 rounded-lg border p-4 ${
                  stop.id === routeData.student.stop_id
                    ? "border-primary bg-primary/5"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-semibold ${
                    stop.id === routeData.student.stop_id
                      ? "bg-primary text-primary-foreground"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <p className="font-medium text-slate-900">{stop.name}</p>
                    {stop.id === routeData.student.stop_id && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        Your Stop
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {stop.latitude.toFixed(6)}, {stop.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </Card>
    </div>
  );
}

