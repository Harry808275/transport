"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/lib/store";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "disconnected">("checking");

  // Check backend connectivity on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api"}/health`, {
          method: "GET",
          headers: { "Accept": "application/json" },
        });
        if (response.ok) {
          setBackendStatus("connected");
        } else {
          setBackendStatus("disconnected");
        }
      } catch (err) {
        setBackendStatus("disconnected");
      }
    };
    checkBackend();
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post("/admin/login", form);
      setAuth(data.token, "admin");
      router.push("/admin/buses");
    } catch (err: any) {
      console.error("Login error:", err);
      if (err.code === "ERR_NETWORK" || err.message?.includes("Network Error")) {
        setError("Cannot connect to backend. Make sure Laravel server is running on http://127.0.0.1:8000");
      } else {
        const message = err?.response?.data?.message || err?.message || "Invalid credentials";
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form
        onSubmit={submit}
        className="w-full max-w-md space-y-4 rounded-xl border border-border bg-white p-8 shadow"
      >
        <div>
          <h1 className="text-2xl font-semibold">Admin Sign In</h1>
          <p className="text-sm text-muted-foreground">
            Use your admin credentials to continue.
          </p>
        </div>
        {backendStatus === "disconnected" && (
          <p className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-600">
            ⚠️ Cannot connect to backend. Make sure Laravel server is running on http://127.0.0.1:8000
            <br />
            <span className="text-xs mt-1 block">API URL: {process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api"}</span>
          </p>
        )}
        {backendStatus === "connected" && (
          <p className="rounded border border-emerald-200 bg-emerald-50 p-2 text-sm text-emerald-700">
            ✓ Backend connected successfully
          </p>
        )}
        {error && backendStatus === "connected" && (
          <p className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-600">
            {error}
          </p>
        )}
        <Input
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
        />
        <Input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </div>
  );
}

