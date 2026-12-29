"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Navbar } from "@/components/Navbar";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Login failed");
      return;
    }

    if (nextUrl) {
      router.push(nextUrl);
    } else if (["OWNER", "MANAGER", "FRONT_DESK", "TRAINER"].includes(data.user.role)) {
      router.push("/admin");
    } else {
      router.push("/portal");
    }
    router.refresh();
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-white">Sign in to PulseForge</h1>
        <p className="mt-1 text-sm text-slate-400">Access your Member Portal or Staff Admin Console.</p>

        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            1-Click Demo Credentials
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo("rohan.sharma@example.in", "Member@123")}
              className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"
            >
              Member (Rohan)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("owner@pulseforge.in", "Admin@123")}
              className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/25"
            >
              Owner (Admin)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("desk@pulseforge.in", "Admin@123")}
              className="rounded-lg bg-sky-500/15 border border-sky-500/30 px-2.5 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
            >
              Front Desk
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.in"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          New to PulseForge?{" "}
          <Link href="/join" className="font-medium text-emerald-400 hover:text-emerald-300">
            Register online
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
