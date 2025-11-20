"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import { LiveMap } from "@/components/maps/live-map";
import { echo } from "@/lib/echo";

type RouteData = {
  student: {
    id: number;
    name: string;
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
};

type BusLocation = {
  bus_id: number;
  lat: number;
  lng: number;
  status: string;
};

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate ETA in minutes
function calculateETA(
  busLat: number,
  busLng: number,
  stopLat: number,
  stopLng: number,
  speed: number = 30
): number {
  const distance = calculateDistance(busLat, busLng, stopLat, stopLng);
  const timeInHours = distance / speed;
  return Math.round(timeInHours * 60); // Convert to minutes
}

export default function ParentLiveTrackingPage() {
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [busLocation, setBusLocation] = useState<BusLocation | null>(null);
  const [currentSpeed, setCurrentSpeed] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<any[]>([]);

  // Request notification permission on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const parent = JSON.parse(localStorage.getItem("parent") ?? "{}");
    const student = parent?.students?.[0];
    if (!student) {
      setLoading(false);
      return;
    }

    // Fetch route data
    api
      .get(`/parent/route/${student.id}`)
      .then((res) => {
        setRouteData(res.data);
        const busId = res.data.route?.bus_id;
        if (busId) {
          // Fetch bus location
          return api.get(`/parent/bus-location/${busId}`);
        }
        return null;
      })
      .then((busRes) => {
        if (busRes) {
          setBusLocation(busRes.data);
          if (busRes.data.speed !== undefined) {
            setCurrentSpeed(busRes.data.speed);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load tracking data:", err);
        setLoading(false);
      });
  }, []);

  // Listen to real-time location updates
  useEffect(() => {
    if (!echo || !busLocation) return;

    const channel = echo
      .channel(`bus.${busLocation.bus_id}`)
      .listen("BusLocationUpdated", (payload: { lat: number; lng: number; speed?: number }) => {
        setBusLocation((prev) =>
          prev
            ? {
                ...prev,
                lat: payload.lat,
                lng: payload.lng,
              }
            : prev
        );
        if (payload.speed !== undefined) {
          setCurrentSpeed(payload.speed);
        }
      });

    // Listen to alerts for this bus
    const alertsChannel = echo.channel("alerts").listen("AlertRaised", (payload: any) => {
      if (payload.bus?.id === busLocation.bus_id) {
        // Add to alerts state
        setAlerts((prev) => [payload, ...prev].slice(0, 5));
        
        // Show alert notification
        if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
          new Notification(`Bus Alert: ${payload.message}`, {
            body: `Bus ${payload.bus.bus_number} - ${payload.type}`,
            icon: "/favicon.ico",
          });
        }
      }
    });

    return () => {
      channel.stopListening("BusLocationUpdated");
      alertsChannel.stopListening("AlertRaised");
    };
  }, [busLocation]);

  // Check for bus arrival proximity (5 minutes away)
  useEffect(() => {
    if (!busLocation || !studentStop || !currentSpeed) return;

    const checkProximity = () => {
      const distance = calculateDistance(
        busLocation.lat,
        busLocation.lng,
        studentStop.latitude,
        studentStop.longitude
      );
      const etaMinutes = calculateETA(
        busLocation.lat,
        busLocation.lng,
        studentStop.latitude,
        studentStop.longitude,
        currentSpeed
      );

      // Alert when bus is 5 minutes away
      if (etaMinutes <= 5 && etaMinutes > 0 && distance < 2) {
        if (typeof window !== "undefined" && "Notification" in window) {
          if (Notification.permission === "granted") {
            new Notification("Bus Arriving Soon!", {
              body: `Bus is approximately ${etaMinutes} minutes away from ${studentStop.name}`,
              icon: "/favicon.ico",
              tag: "bus-arrival",
            });
          } else if (Notification.permission === "default") {
            Notification.requestPermission();
          }
        }
      }
    };

    const interval = setInterval(checkProximity, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [busLocation, studentStop, currentSpeed]);

  // Find student's stop
  const studentStop = useMemo(() => {
    if (!routeData?.stops || !routeData.student) return null;
    return routeData.stops.find(
      (stop) => stop.id === routeData.student.stop_id
    );
  }, [routeData]);

  // Calculate ETA to student's stop
  const etaToStop = useMemo(() => {
    if (!busLocation || !studentStop || !currentSpeed) return null;
    return calculateETA(
      busLocation.lat,
      busLocation.lng,
      studentStop.latitude,
      studentStop.longitude,
      currentSpeed
    );
  }, [busLocation, studentStop, currentSpeed]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900 mx-auto"></div>
          <p className="text-slate-600">Loading bus location...</p>
        </div>
      </div>
    );
  }

  if (!routeData || !busLocation) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-lg font-medium text-slate-900">
          No bus assigned to your student
        </p>
        <p className="text-sm text-slate-500">
          Please contact the school administration
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">
          Live Tracking
        </h1>
        <p className="mt-1 text-slate-600">
          {routeData.student.name}'s Bus • Bus #{routeData.route.bus_id} • {routeData.route.name}
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Bus Status
          </p>
          <p className="mt-1 text-lg font-semibold capitalize text-slate-900">
            {busLocation.status.replace("_", " ")}
          </p>
        </div>
        {etaToStop !== null && (
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-slate-500">
              ETA to Stop
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {etaToStop} min
            </p>
          </div>
        )}
        {currentSpeed !== null && (
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-slate-500">
              Current Speed
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {currentSpeed} km/h
            </p>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <LiveMap
          busId={busLocation.bus_id}
          initial={{
            lat: busLocation.lat,
            lng: busLocation.lng,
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

      {/* Student Stop Info */}
      {studentStop && (
        <div className="rounded-lg border bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-900">
            Your student's stop
          </p>
          <p className="mt-1 text-lg font-semibold text-emerald-800">
            {studentStop.name}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            Stop #{studentStop.order} on the route
          </p>
          {etaToStop !== null && etaToStop <= 5 && (
            <div className="mt-3 rounded-lg bg-amber-100 p-2">
              <p className="text-xs font-medium text-amber-900">
                ⚠️ Bus arriving in {etaToStop} minutes!
              </p>
            </div>
          )}
        </div>
      )}

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Active Alerts</h3>
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-lg border p-3 ${
                alert.severity === "critical" || alert.type === "sos"
                  ? "border-red-200 bg-red-50"
                  : alert.severity === "high"
                  ? "border-amber-200 bg-amber-50"
                  : "border-blue-200 bg-blue-50"
              }`}
            >
              <p className="text-sm font-medium text-slate-900">{alert.message}</p>
              <p className="mt-1 text-xs text-slate-500">
                {new Date(alert.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

