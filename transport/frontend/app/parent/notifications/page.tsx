"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { echo } from "@/lib/echo";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Clock, Bell } from "lucide-react";

type Notification = {
  id: number;
  type: string;
  message: string;
  created_at: string;
};

export default function ParentNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/parent/notifications")
      .then((res) => {
        setNotifications(res.data);
      })
      .catch((err) => {
        console.error("Failed to load notifications:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Listen to real-time alerts
  useEffect(() => {
    if (!echo) return;

    const alertsChannel = echo.channel("alerts").listen("AlertRaised", (payload: any) => {
      const newNotification = {
        id: payload.id || Date.now(),
        type: payload.type === "sos" ? "emergency" : payload.type,
        message: `Alert: ${payload.message}`,
        created_at: payload.created_at || new Date().toISOString(),
      };
      setNotifications((prev) => [newNotification, ...prev]);
    });

    return () => {
      alertsChannel.stopListening("AlertRaised");
    };
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "delay":
      case "emergency":
        return <AlertCircle className="h-5 w-5 text-amber-600" />;
      case "boarding":
      case "arrival":
      case "trip_completed":
        return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
      default:
        return <Bell className="h-5 w-5 text-blue-600" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "delay":
      case "emergency":
        return "border-amber-200 bg-amber-50";
      case "boarding":
      case "arrival":
      case "trip_completed":
        return "border-emerald-200 bg-emerald-50";
      default:
        return "border-blue-200 bg-blue-50";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary mx-auto"></div>
          <p className="text-slate-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Notifications</h1>
        <p className="mt-1 text-slate-600">Stay updated with bus and trip alerts</p>
      </div>

      {notifications.length === 0 ? (
        <Card className="p-8 text-center">
          <Bell className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-600">No notifications yet</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Card key={notif.id} className={`border p-4 ${getNotificationColor(notif.type)}`}>
              <div className="flex items-start gap-4">
                <div className="mt-0.5">{getNotificationIcon(notif.type)}</div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{notif.message}</p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    <span>{new Date(notif.created_at).toLocaleString()}</span>
                    {notif.type && (
                      <span className="ml-2 rounded-full bg-white/80 px-2 py-0.5 text-xs capitalize">
                        {notif.type.replace("_", " ")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

