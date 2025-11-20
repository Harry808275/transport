"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { AdminShell } from "@/components/admin/admin-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AdminRoutesPage() {
  const [routes, setRoutes] = useState<any[]>([]);

  useEffect(() => {
    api.get("/admin/routes").then((res) => setRoutes(res.data.data ?? res.data));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Routes</h1>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Bus</TableHead>
                <TableHead>Stops</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((route) => (
                <TableRow key={route.id}>
                  <TableCell>{route.name}</TableCell>
                  <TableCell>{route.bus?.bus_number ?? "—"}</TableCell>
                  <TableCell>{route.stops?.length ?? 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}

