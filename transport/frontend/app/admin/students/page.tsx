"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { AdminShell } from "@/components/admin/admin-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    api.get("/admin/students").then((res) => setStudents(res.data.data ?? res.data));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Students</h1>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Parent</TableHead>
                <TableHead>Stop</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.class}</TableCell>
                  <TableCell>{student.parent?.name}</TableCell>
                  <TableCell>{student.stop?.name}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}

