"use client";

import type { ReactNode } from "react";
import { DriverShell } from "@/components/driver/driver-shell";

export default function DriverAppLayout({ children }: { children: ReactNode }) {
  return <DriverShell>{children}</DriverShell>;
}

