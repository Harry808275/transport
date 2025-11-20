"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Navigation } from "lucide-react";

const routeStops = [
  { name: "Karachi Depot", eta: "06:00", notes: "Vehicle check", status: "Completed" },
  { name: "Hyderabad Station", eta: "08:40", notes: "Parent pickup", status: "Completed" },
  { name: "Sukkur Hub", eta: "11:10", notes: "Refuel", status: "Completed" },
  { name: "Multan Central", eta: "14:00", notes: "Parent drop", status: "In progress" },
  { name: "Faisalabad South", eta: "17:20", notes: "Break", status: "Queued" },
  { name: "Lahore Terminal", eta: "19:45", notes: "Final stop", status: "Upcoming" },
];

export default function DriverRoutePage() {
  return (
    <div className="space-y-6">
      <Card className="driver-card">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.45em] text-slate-400">Live route</p>
            <CardTitle>Karachi → Lahore</CardTitle>
            <p className="text-sm text-slate-500">Confirm each stop to notify parents automatically.</p>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
            <Navigation className="h-3.5 w-3.5" />
            1,210 km
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          {routeStops.map((stop, idx) => (
            <div
              key={stop.name}
              className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-2 text-primary">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Stop {idx + 1}: {stop.name}
                  </p>
                  <p className="text-xs text-slate-500">{stop.notes}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  ETA {stop.eta}
                </span>
                <span
                  className="rounded-full border px-3 py-1 text-xs font-semibold"
                  data-status={stop.status}
                >
                  {stop.status}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

