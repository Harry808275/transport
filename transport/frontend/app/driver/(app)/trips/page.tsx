"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const tripHistory = [
  { date: "Nov 18, 2025", route: "KHI → HYD", distance: "180 km", status: "Completed", earnings: "Rs 18,500" },
  { date: "Nov 17, 2025", route: "KHI → LHR", distance: "1,210 km", status: "Completed", earnings: "Rs 92,000" },
  { date: "Nov 15, 2025", route: "KHI → FSD", distance: "1,050 km", status: "Completed", earnings: "Rs 86,000" },
  { date: "Nov 12, 2025", route: "KHI → ISB", distance: "1,360 km", status: "Completed", earnings: "Rs 105,000" },
];

export default function DriverTripsPage() {
  return (
    <div className="space-y-6">
      <Card className="driver-card">
        <CardHeader>
          <CardTitle>Trip history</CardTitle>
          <p className="text-sm text-slate-500">Recent assignments synced from dispatch.</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Distance</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Earnings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tripHistory.map((trip) => (
                <TableRow key={trip.date}>
                  <TableCell className="font-medium text-slate-900">{trip.date}</TableCell>
                  <TableCell>{trip.route}</TableCell>
                  <TableCell>{trip.distance}</TableCell>
                  <TableCell>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                      {trip.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">{trip.earnings}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

