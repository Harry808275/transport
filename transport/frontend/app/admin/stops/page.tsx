"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { AdminShell } from "@/components/admin/admin-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AdminStopsPage() {
  const [stops, setStops] = useState<any[]>([]);

  useEffect(() => {
    api.get("/admin/stops").then((res) => setStops(res.data.data ?? res.data));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Stops</h1>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Coordinates</TableHead>
                <TableHead>Order</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stops.map((stop) => (
                <TableRow key={stop.id}>
                  <TableCell>{stop.name}</TableCell>
                  <TableCell>{stop.route?.name}</TableCell>
                  <TableCell>
                    {stop.latitude}, {stop.longitude}
                  </TableCell>
                  <TableCell>{stop.order}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}

