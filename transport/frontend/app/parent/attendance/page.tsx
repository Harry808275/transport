"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { CheckCircle2, XCircle, Clock } from "lucide-react";

type AttendanceRecord = {
  id: number;
  student_id: number;
  student_name: string;
  date: string;
  status: "present" | "absent" | "unknown";
  trip_started_at: string | null;
  trip_ended_at: string | null;
};

export default function ParentAttendancePage() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/parent/attendance")
      .then((res) => {
        setAttendance(res.data);
      })
      .catch((err) => {
        console.error("Failed to load attendance:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary mx-auto"></div>
          <p className="text-slate-600">Loading attendance...</p>
        </div>
      </div>
    );
  }

  const groupedByDate = attendance.reduce((acc, record) => {
    const date = record.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(record);
    return acc;
  }, {} as Record<string, AttendanceRecord[]>);

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
      case "absent":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "bg-emerald-50 border-emerald-200";
      case "absent":
        return "bg-red-50 border-red-200";
      default:
        return "bg-slate-50 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Attendance History</h1>
        <p className="mt-1 text-slate-600">View your child's bus attendance records</p>
      </div>

      {sortedDates.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-slate-600">No attendance records found</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date) => {
            const records = groupedByDate[date];
            return (
              <Card key={date} className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {new Date(date).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </h3>
                  <span className="text-sm text-slate-500">
                    {records.filter((r) => r.status === "present").length} / {records.length} present
                  </span>
                </div>
                <div className="space-y-3">
                  {records.map((record) => (
                    <div
                      key={record.id}
                      className={`flex items-center gap-4 rounded-lg border p-4 ${getStatusColor(record.status)}`}
                    >
                      <div>{getStatusIcon(record.status)}</div>
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{record.student_name}</p>
                        <div className="mt-1 flex gap-4 text-xs text-slate-600">
                          {record.trip_started_at && (
                            <span>
                              Boarded: {new Date(record.trip_started_at).toLocaleTimeString()}
                            </span>
                          )}
                          {record.trip_ended_at && (
                            <span>
                              Left: {new Date(record.trip_ended_at).toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                            record.status === "present"
                              ? "bg-emerald-100 text-emerald-700"
                              : record.status === "absent"
                              ? "bg-red-100 text-red-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {record.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

