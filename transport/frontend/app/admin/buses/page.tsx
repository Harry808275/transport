"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { AdminShell } from "@/components/admin/admin-shell";
import { BusTable } from "@/components/admin/bus-table";
import { StatGrid } from "@/components/admin/stat-grid";

export default function AdminBusesPage() {
  const [buses, setBuses] = useState<any[]>([]);

  useEffect(() => {
    api.get("/admin/buses").then((res) => setBuses(res.data.data ?? res.data));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Fleet Overview</h1>
          <p className="text-sm text-muted-foreground">
            Manage buses, statuses, and assignments.
          </p>
        </div>
        <StatGrid
          stats={[
            { label: "Total Buses", value: buses.length },
            {
              label: "In Service",
              value: buses.filter((b) => b.status === "en_route").length,
            },
            {
              label: "Idle",
              value: buses.filter((b) => b.status === "idle").length,
            },
          ]}
        />
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <BusTable buses={buses} />
        </div>
      </div>
    </AdminShell>
  );
}

