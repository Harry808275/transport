"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type DemoMode = "manual" | "karachi-lahore";

const KARACHI_TO_LAHORE_ROUTE = [
  { lat: 24.8607, lng: 67.0011 }, // Karachi
  { lat: 25.396, lng: 68.3578 }, // Hyderabad
  { lat: 27.7052, lng: 68.8574 }, // Sukkur
  { lat: 29.3960, lng: 71.6833 }, // Multan
  { lat: 30.1575, lng: 71.5249 }, // Khanewal area
  { lat: 31.4504, lng: 73.1350 }, // Faisalabad region
  { lat: 31.5204, lng: 74.3587 }, // Lahore
];

const haversineKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const c = sinLat * sinLat + sinLng * sinLng * Math.cos(lat1) * Math.cos(lat2);
  const d = 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
  return R * d;
};

const AUTO_INTERVAL_MS = 3000;

export default function TestTrackingPage() {
  const [buses, setBuses] = useState<any[]>([]);
  const [selectedBusId, setSelectedBusId] = useState<number | null>(null);
  const [lat, setLat] = useState("24.8607");
  const [lng, setLng] = useState("67.0011");
  const [speed, setSpeed] = useState("30");
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [updateCount, setUpdateCount] = useState(0);
  const [mode, setMode] = useState<DemoMode>("manual");

  const runningRef = useRef(false);
  const demoRouteProgressRef = useRef<{ segmentIndex: number; distanceIntoSegment: number }>({
    segmentIndex: 0,
    distanceIntoSegment: 0,
  });

  useEffect(() => {
    api
      .get("/admin/buses/live")
      .then((res) => {
        setBuses(res.data);
        if (res.data.length > 0 && !selectedBusId) {
          setSelectedBusId(res.data[0].id);
        }
      })
      .catch((err) => {
        console.error("Failed to load buses", err);
        setStatus("Error loading buses");
      });
  }, []);

  useEffect(() => {
    if (mode === "karachi-lahore") {
      setLat(KARACHI_TO_LAHORE_ROUTE[0].lat.toFixed(4));
      setLng(KARACHI_TO_LAHORE_ROUTE[0].lng.toFixed(4));
      setSpeed("120");
    }
  }, [mode]);

  const sendLocationUpdate = async () => {
    if (!selectedBusId) {
      setStatus("Please select a bus");
      return;
    }

    try {
      const response = await api.post(`/admin/buses/${selectedBusId}/test-location`, {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        speed: parseFloat(speed),
      });

      setStatus(`✅ Location updated: ${response.data.location.lat}, ${response.data.location.lng}`);
      setUpdateCount((prev) => prev + 1);
    } catch (error: any) {
      setStatus(`❌ Error: ${error.response?.data?.message || error.message}`);
    }
  };

  const startAutoUpdate = () => {
    if (!selectedBusId) {
      setStatus("Please select a bus");
      return;
    }
    if (isRunning) return;

    const initialLat = mode === "karachi-lahore" ? KARACHI_TO_LAHORE_ROUTE[0].lat : parseFloat(lat);
    const initialLng = mode === "karachi-lahore" ? KARACHI_TO_LAHORE_ROUTE[0].lng : parseFloat(lng);

    let currentLat = initialLat;
    let currentLng = initialLng;
    let direction = Math.random() * Math.PI * 2;

    if (mode === "karachi-lahore") {
      demoRouteProgressRef.current = { segmentIndex: 0, distanceIntoSegment: 0 };
      setLat(initialLat.toFixed(6));
      setLng(initialLng.toFixed(6));
      setSpeed("120");
    }

    setIsRunning(true);
    runningRef.current = true;
    setStatus(
      mode === "karachi-lahore"
        ? "🟢 Karachi → Lahore demo running at 120 km/h"
        : "🟢 Auto-updating started..."
    );

    const interval = window.setInterval(async () => {
      if (!runningRef.current) {
        clearInterval(interval);
        return;
      }

      try {
        let simulatedSpeed = Number(speed) || 30;

        if (mode === "manual") {
          const moveSpeed = 0.0001;
          currentLat += Math.cos(direction) * moveSpeed * (0.5 + Math.random());
          currentLng += Math.sin(direction) * moveSpeed * (0.5 + Math.random());
          if (Math.random() < 0.1) {
            direction += (Math.random() - 0.5) * 0.5;
          }
          simulatedSpeed = Math.round(25 + Math.random() * 15);
        } else {
          const path = KARACHI_TO_LAHORE_ROUTE;
          const state = demoRouteProgressRef.current;
          const speedKmh = 120;
          const speedMps = (speedKmh * 1000) / 3600;
          let distanceToTravel = speedMps * (AUTO_INTERVAL_MS / 1000);

          while (distanceToTravel > 0) {
            const startPoint = path[state.segmentIndex];
            const nextPoint =
              path[state.segmentIndex + 1] ?? path[path.length - 1];
            if (!nextPoint) break;

            const segmentMeters = haversineKm(startPoint, nextPoint) * 1000;
            if (segmentMeters === 0) {
              state.segmentIndex =
                state.segmentIndex + 1 < path.length - 1 ? state.segmentIndex + 1 : 0;
              state.distanceIntoSegment = 0;
              continue;
            }

            const remaining = segmentMeters - state.distanceIntoSegment;
            const travel = Math.min(remaining, distanceToTravel);
            state.distanceIntoSegment += travel;
            distanceToTravel -= travel;

            const progress = state.distanceIntoSegment / segmentMeters;
            currentLat = startPoint.lat + (nextPoint.lat - startPoint.lat) * progress;
            currentLng = startPoint.lng + (nextPoint.lng - startPoint.lng) * progress;

            if (state.distanceIntoSegment >= segmentMeters) {
              state.segmentIndex =
                state.segmentIndex + 1 < path.length - 1 ? state.segmentIndex + 1 : 0;
              state.distanceIntoSegment = 0;
            }
          }

          simulatedSpeed = 120;
          setLat(currentLat.toFixed(6));
          setLng(currentLng.toFixed(6));
        }

        const payload = {
          lat: parseFloat(currentLat.toFixed(6)),
          lng: parseFloat(currentLng.toFixed(6)),
          speed: simulatedSpeed,
        };

        await api.post(`/admin/buses/${selectedBusId}/test-location`, payload);

        setLat(payload.lat.toFixed(6));
        setLng(payload.lng.toFixed(6));
        setUpdateCount((prev) => prev + 1);
        setStatus(
          mode === "karachi-lahore"
            ? "🟢 Karachi → Lahore demo running at 120 km/h"
            : `🟢 Auto-updating...`
        );
      } catch (error: any) {
        setStatus(`❌ Error: ${error.response?.data?.message || error.message}`);
        setIsRunning(false);
        runningRef.current = false;
        clearInterval(interval);
      }
    }, AUTO_INTERVAL_MS);

    (window as any).testTrackingInterval = interval;
  };

  const stopAutoUpdate = () => {
    setIsRunning(false);
    runningRef.current = false;
    if ((window as any).testTrackingInterval) {
      clearInterval((window as any).testTrackingInterval);
    }
    setStatus("⏸️ Auto-updating stopped");
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Test Bus Location Tracking</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manually update bus locations to test the live tracking feature
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Bus Selection</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Select Bus</label>
                <select
                  value={selectedBusId || ""}
                  onChange={(e) => setSelectedBusId(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">-- Select a bus --</option>
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.bus_number} - {bus.driver?.name || "No driver"}
                    </option>
                  ))}
                </select>
              </div>

              {selectedBusId && (
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Current Status</p>
                  <p className="text-sm font-medium">
                    {buses.find((b) => b.id === selectedBusId)?.status || "Unknown"}
                  </p>
                  {buses.find((b) => b.id === selectedBusId)?.current_lat && (
                    <p className="text-xs text-slate-500 mt-1">
                      Last: {buses.find((b) => b.id === selectedBusId)?.current_lat?.toFixed(4)},{" "}
                      {buses.find((b) => b.id === selectedBusId)?.current_lng?.toFixed(4)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Location Data</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Simulation Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as DemoMode)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="manual">Manual (custom coordinates)</option>
                  <option value="karachi-lahore">Karachi → Lahore demo (120 km/h)</option>
                </select>
                <p className="mt-1 text-xs text-slate-500">
                  Manual mode lets you enter any coordinates. The Karachi → Lahore demo follows Pakistan's highway
                  corridor at highway speed.
                </p>
              </div>
              {mode === "manual" ? (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2">Latitude</label>
                    <Input
                      type="number"
                      step="0.000001"
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      placeholder="24.8607"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Longitude</label>
                    <Input
                      type="number"
                      step="0.000001"
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                      placeholder="67.0011"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Speed (km/h)</label>
                    <Input
                      type="number"
                      value={speed}
                      onChange={(e) => setSpeed(e.target.value)}
                      placeholder="30"
                    />
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">Karachi → Lahore Demo</p>
                  <p className="mt-1 text-xs">
                    Route passes Karachi, Hyderabad, Sukkur, Multan, Faisalabad and ends in Lahore. Updates stream at
                    highway speed (120 km/h) every 3 seconds.
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Current point: {lat}, {lng}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Controls</h2>
          <div className="flex flex-wrap gap-3">
            <Button onClick={sendLocationUpdate} disabled={!selectedBusId || isRunning}>
              Send Single Update
            </Button>
            {!isRunning ? (
              <Button onClick={startAutoUpdate} disabled={!selectedBusId} variant="default">
                Start Auto-Update (Every 3s)
              </Button>
            ) : (
              <Button onClick={stopAutoUpdate} className="bg-red-600 hover:bg-red-700 text-white">
                Stop Auto-Update
              </Button>
            )}
          </div>

          {status && (
            <div className={`mt-4 p-3 rounded-lg ${
              status.includes("✅") || status.includes("🟢")
                ? "bg-green-50 text-green-700"
                : status.includes("❌")
                ? "bg-red-50 text-red-700"
                : "bg-blue-50 text-blue-700"
            }`}>
              <p className="text-sm">{status}</p>
            </div>
          )}

          {updateCount > 0 && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">
                Total updates sent: <strong>{updateCount}</strong>
              </p>
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-blue-50 p-6">
          <h3 className="font-semibold text-blue-900 mb-2">📝 Instructions</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
            <li>Select a bus from the dropdown</li>
            <li>
              Choose <strong>Manual</strong> mode for custom coordinates or <strong>Karachi → Lahore</strong> to watch a
              full highway journey at 120 km/h
            </li>
            <li>In manual mode, type the latitude, longitude and desired speed</li>
            <li>Click "Send Single Update" to send one location update</li>
            <li>Click "Start Auto-Update" to simulate continuous GPS tracking (updates every 3 seconds)</li>
            <li>Open the Live Tracking page in another tab to see the bus move in real-time</li>
            <li>Make sure broadcasting is configured (see backend setup)</li>
          </ol>
        </div>
      </div>
    </AdminShell>
  );
}

