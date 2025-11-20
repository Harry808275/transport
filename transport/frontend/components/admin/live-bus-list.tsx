"use client";

import { cn } from "@/lib/utils";

type LiveBus = {
  id: number;
  bus_number: string;
  plate_no?: string;
  status: string;
  updated_at?: string;
  driver?: { name?: string | null };
  current_lat?: number | null;
  current_lng?: number | null;
};

const statusColors: Record<string, string> = {
  idle: "bg-slate-200 text-slate-800",
  en_route: "bg-emerald-100 text-emerald-800",
  maintenance: "bg-amber-100 text-amber-800",
};

export function LiveBusList({
  buses,
  selectedId,
  onSelect,
}: {
  buses: LiveBus[];
  selectedId: number | null;
  onSelect: (busId: number) => void;
}) {
  if (!buses.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">
        No buses are available yet. Create a bus in the admin panel to see it
        here.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {buses.map((bus) => (
        <button
          key={bus.id}
          onClick={() => onSelect(bus.id)}
          className={cn(
            "w-full rounded-lg border px-4 py-3 text-left transition hover:border-slate-400",
            bus.id === selectedId
              ? "border-slate-900 bg-slate-900/5"
              : "border-slate-200 bg-white"
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {bus.bus_number}
              </p>
              <p className="text-xs text-slate-500">
                {bus.driver?.name ?? "Unassigned"}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-2 py-1 text-[11px] font-medium capitalize",
                statusColors[bus.status] ?? "bg-slate-200 text-slate-800"
              )}
            >
              {bus.status.replace("_", " ")}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Last update:{" "}
            {bus.updated_at
              ? new Date(bus.updated_at).toLocaleTimeString()
              : "—"}
          </p>
          <p className="text-[11px] text-slate-500">
            {bus.current_lat && bus.current_lng
              ? `${bus.current_lat.toFixed(4)}, ${bus.current_lng.toFixed(4)}`
              : "No GPS fix yet"}
          </p>
        </button>
      ))}
    </div>
  );
}

