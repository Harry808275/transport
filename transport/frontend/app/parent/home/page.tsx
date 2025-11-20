"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { echo } from "@/lib/echo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Map, Clock, Bus, User, AlertCircle, CheckCircle2, XCircle, Bell } from "lucide-react";
import Link from "next/link";

type DashboardData = {
  parent: { name: string; email: string };
  students: Array<{ id: number; name: string; class: string }>;
  active_bus: {
    id: number;
    bus_number: string;
    status: string;
    lat: number;
    lng: number;
  } | null;
  current_trip: {
    id: number;
    started_at: string;
    route_name: string;
  } | null;
};

export default function ParentHomePage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dashboardRes, notificationsRes] = await Promise.all([
          api.get("/parent/dashboard"),
          api.get("/parent/notifications"),
        ]);
        setDashboard(dashboardRes.data);
        setNotifications(notificationsRes.data.slice(0, 5));
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Listen to real-time alerts
  useEffect(() => {
    if (!echo || !dashboard?.active_bus) return;

    // Listen to alerts channel
    const alertsChannel = echo.channel("alerts").listen("AlertRaised", (payload: any) => {
      // Check if alert is for parent's bus
      if (payload.bus?.id === dashboard.active_bus?.id) {
        const newNotification = {
          id: Date.now(),
          type: payload.type === "sos" ? "emergency" : payload.type,
          message: `Alert: ${payload.message}`,
          created_at: payload.created_at || new Date().toISOString(),
        };
        setNotifications((prev) => [newNotification, ...prev].slice(0, 5));
      }
    });

    return () => {
      alertsChannel.stopListening("AlertRaised");
    };
  }, [dashboard?.active_bus]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary mx-auto"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-slate-600">Failed to load dashboard</p>
      </div>
    );
  }

  const students = dashboard.students || [];
  const student = students.length > 0 ? students[0] : null;
  const busStatus = dashboard.active_bus?.status || "idle";
  const statusColors: Record<string, string> = {
    en_route: "bg-emerald-100 text-emerald-700",
    idle: "bg-slate-100 text-slate-700",
    maintenance: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Welcome back, {dashboard.parent.name}!</h1>
        <p className="mt-1 text-slate-600">Track your child's bus and stay updated</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Bus className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Bus Number</p>
              <p className="text-lg font-semibold text-slate-900">
                {dashboard.active_bus?.bus_number || "—"}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-100 p-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Bus Status</p>
              <p className={`text-lg font-semibold capitalize ${statusColors[busStatus] || statusColors.idle}`}>
                {busStatus.replace("_", " ")}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Students</p>
              <p className="text-lg font-semibold text-slate-900">
                {students.length > 0 ? (
                  students.length === 1 ? (
                    students[0].name
                  ) : (
                    `${students.length} Students`
                  )
                ) : (
                  "—"
                )}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Notifications</p>
              <p className="text-lg font-semibold text-slate-900">{notifications.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/parent/live-tracking">
          <Card className="cursor-pointer transition hover:shadow-md">
            <div className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Map className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Live Tracking</h3>
              </div>
              <p className="text-sm text-slate-600">View real-time bus location and ETA</p>
            </div>
          </Card>
        </Link>

        <Link href="/parent/route">
          <Card className="cursor-pointer transition hover:shadow-md">
            <div className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-emerald-100 p-2">
                  <Bus className="h-6 w-6 text-emerald-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Route Overview</h3>
              </div>
              <p className="text-sm text-slate-600">See full route details and stops</p>
            </div>
          </Card>
        </Link>

        <Link href="/parent/attendance">
          <Card className="cursor-pointer transition hover:shadow-md">
            <div className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2">
                  <CheckCircle2 className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Attendance</h3>
              </div>
              <p className="text-sm text-slate-600">View attendance history</p>
            </div>
          </Card>
        </Link>
      </div>

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Notifications</h2>
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div key={notif.id} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3">
                <div className="mt-0.5">
                  {notif.type === "delay" || notif.type === "emergency" ? (
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{notif.message}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(notif.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Link href="/parent/notifications">
              <Button variant="outline" className="w-full">
                View All Notifications
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Current Trip Info */}
      {dashboard.current_trip && (
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-medium text-slate-900">Active Trip</p>
              <p className="text-xs text-slate-500">
                Started at {new Date(dashboard.current_trip.started_at).toLocaleTimeString()} on{" "}
                {dashboard.current_trip.route_name}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
