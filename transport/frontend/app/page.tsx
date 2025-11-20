import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-8 px-6 text-center">
      <p className="rounded-full border border-primary/30 px-4 py-1 text-xs uppercase tracking-[0.2em] text-primary">
        School Transport Management
      </p>
      <h1 className="text-4xl font-semibold leading-tight">
        Unified admin, parent, and driver experience with real-time GPS tracking.
      </h1>
      <p className="text-muted-foreground">
        Monitor buses, manage routes and students, and keep parents informed with instant alerts.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link className="btn-primary" href="/admin/login">
          Admin Dashboard
        </Link>
        <Link
          className="btn-primary bg-secondary text-secondary-foreground"
          href="/parent/login"
        >
          Parent Portal
        </Link>
      </div>
    </main>
  );
}
