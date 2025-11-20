"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const profile = {
  name: "Ahsan Khan",
  phone: "+92 300 1234567",
  license: "PK-DR-82917",
  experience: "7 years",
  vehicle: "Volvo 9400 - BUS-01",
  nextMaintenance: "Dec 12, 2025",
};

const documents = [
  { name: "License", status: "Valid", expires: "Mar 2026" },
  { name: "CNIC", status: "Verified", expires: "—" },
  { name: "Medical certificate", status: "Pending", expires: "Nov 2025" },
];

export default function DriverProfilePage() {
  return (
    <div className="space-y-6">
      <Card className="driver-card">
        <CardHeader>
          <CardTitle>Driver profile</CardTitle>
          <p className="text-sm text-slate-500">Manage credentials, documents, and compliance.</p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(profile).map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-slate-100 bg-white/70 px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-slate-400">{label.replace(/([A-Z])/g, " $1")}</p>
              <p className="text-sm font-semibold text-slate-900">{value}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="driver-card">
        <CardHeader>
          <CardTitle>Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {documents.map((doc) => (
            <div key={doc.name} className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">{doc.name}</p>
                <p className="text-xs text-slate-500">Expiry: {doc.expires}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {doc.status}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

