import type { ReactNode } from "react";

export default function DriverAuthLayout({ children }: { children: ReactNode }) {
  return <div className="driver-gradient min-h-screen">{children}</div>;
}

