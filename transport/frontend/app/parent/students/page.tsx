"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Map, Phone } from "lucide-react";
import Link from "next/link";

type StudentInfo = {
  id: number;
  name: string;
  class: string;
  route?: {
    id: number;
    name: string;
    bus_id: number;
  };
  stop?: {
    id: number;
    name: string;
  };
  driver?: {
    name: string;
    phone: string;
  };
};

export default function ParentStudentsPage() {
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const parent = JSON.parse(localStorage.getItem("parent") ?? "{}");
    const studentIds = parent?.students || [];

    const loadStudents = async () => {
      try {
        const studentData = await Promise.all(
          studentIds.map(async (student: any) => {
            try {
              const routeRes = await api.get(`/parent/route/${student.id}`);
              return {
                id: student.id,
                name: student.name,
                class: student.class,
                route: routeRes.data.route,
                stop: routeRes.data.stops?.find((s: any) => s.id === routeRes.data.student.stop_id),
                driver: routeRes.data.driver,
              };
            } catch {
              return {
                id: student.id,
                name: student.name,
                class: student.class,
              };
            }
          })
        );
        setStudents(studentData);
      } catch (err) {
        console.error("Failed to load students:", err);
      } finally {
        setLoading(false);
      }
    };

    if (studentIds.length > 0) {
      loadStudents();
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary mx-auto"></div>
          <p className="text-slate-600">Loading students...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">My Students</h1>
        <p className="mt-1 text-slate-600">Manage and track all your children</p>
      </div>

      {students.length === 0 ? (
        <Card className="p-8 text-center">
          <User className="mx-auto h-12 w-12 text-slate-400" />
          <p className="mt-4 text-slate-600">No students registered</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {students.map((student) => (
            <Card key={student.id} className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-full bg-primary/10 p-3">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{student.name}</h3>
                  <p className="text-sm text-slate-600">Class {student.class}</p>
                </div>
              </div>

              {student.route ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Map className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">Route: {student.route.name}</span>
                  </div>
                  {student.stop && (
                    <div className="flex items-center gap-2 text-sm">
                      <Map className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600">Stop: {student.stop.name}</span>
                    </div>
                  )}
                  {student.driver && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600">Driver: {student.driver.name}</span>
                    </div>
                  )}
                  <div className="mt-4 flex gap-2">
                    <Link href={`/parent/live-tracking`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        Track Bus
                      </Button>
                    </Link>
                    <Link href={`/parent/route`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        View Route
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="text-sm text-amber-800">No route assigned. Please contact the school.</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

