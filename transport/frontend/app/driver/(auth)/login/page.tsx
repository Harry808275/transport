"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, LockKeyhole, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/lib/store";

export default function DriverLoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [form, setForm] = useState({ phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post("/driver/login", form);
      setAuth(data.token, "driver");
      if (typeof window !== "undefined") {
        window.localStorage.setItem("driver_profile", JSON.stringify(data.driver));
      }
      router.push("/driver");
    } catch (err: any) {
      const message = err?.response?.data?.message ?? "Unable to sign in";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/50 bg-white/80 shadow-2xl backdrop-blur">
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="driver-gradient relative hidden flex-col justify-between p-10 text-white lg:flex">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.6em] text-white/80">Transport driver</p>
              <h2 className="text-3xl font-bold leading-tight">
                Stay in sync with dispatch. Navigate routes, update locations, and keep parents informed.
              </h2>
              <p className="text-sm text-white/80">
                Your dashboard mirrors the admin console with live maps, trip controls, and instant SOS broadcasting.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-6 text-sm text-white/90 backdrop-blur">
              <p className="font-semibold tracking-wide text-white/80">Brand palette</p>
              <div className="mt-4 flex gap-3">
                <span className="h-10 w-10 rounded-full border border-white/40 bg-[#2563EB]" />
                <span className="h-10 w-10 rounded-full border border-white/40 bg-[#10B981]" />
                <span className="h-10 w-10 rounded-full border border-white/40 bg-[#0F172A]" />
              </div>
            </div>
          </div>
          <div className="p-8 sm:p-10">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.45em] text-slate-400">Driver console</p>
              <h1 className="text-2xl font-semibold text-slate-900">Sign in to your shift</h1>
              <p className="text-sm text-slate-500">Use your registered phone number and password.</p>
            </div>
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-medium text-slate-700">
                  Phone number
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <Input
                    id="phone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+92 300 1234567"
                    className="border-0 focus-visible:ring-0"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                  <LockKeyhole className="h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="border-0 focus-visible:ring-0"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-primary py-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

