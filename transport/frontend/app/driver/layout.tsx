import type { ReactNode } from "react";

export default function DriverRootLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen text-foreground">{children}</div>;
}

