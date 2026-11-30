"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Ship } from "lucide-react";
import { adminLogin, fetchAdminMe } from "@/lib/admin-auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@vnsails.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const user = await fetchAdminMe();
      if (!active) return;
      if (user) {
        router.replace("/admin");
        return;
      }
      setChecking(false);
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await adminLogin(email.trim(), password);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted">
        Checking session…
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(43,152,186,0.18),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(23,98,122,0.14),transparent_40%)]" />
      <div className="relative mx-auto flex min-h-screen w-[min(1080px,calc(100%-2rem))] items-center justify-center py-10">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-[0_24px_60px_rgba(13,58,77,0.12)]">
          <div className="bg-[#dff3f2] px-6 py-7 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-white">
              <Ship className="h-6 w-6" />
            </div>
            <p className="font-[family-name:var(--font-display)] text-xl font-bold text-brand-deep">
              VNSAILS Admin
            </p>
            <p className="mt-1 text-sm text-muted">Sign in to manage bookings and content</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 px-6 py-6">
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-brand-deep">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--line)] bg-white pr-3 pl-10 outline-none focus:border-accent"
                  placeholder="admin@vnsails.com"
                />
              </div>
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-brand-deep">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--line)] bg-white pr-11 pl-10 outline-none focus:border-accent"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-brand-deep"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-accent h-11 w-full rounded-xl text-sm disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
