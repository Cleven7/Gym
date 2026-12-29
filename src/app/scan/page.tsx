"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, LogIn, LogOut, QrCode, XCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";

interface ScanContext {
  kioskValid: boolean;
  kioskError: string | null;
  memberName: string;
  memberCode: string;
  memberStatus: string;
  branchName: string;
  presence: "IN" | "OUT";
  lastLog: { action: "ENTRY" | "EXIT"; timestamp: string } | null;
}

function ScanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const kioskToken = searchParams.get("kiosk") ?? "";

  const [ctx, setCtx] = useState<ScanContext | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    action: "ENTRY" | "EXIT";
    timestamp: string;
    presence: "IN" | "OUT";
  } | null>(null);

  useEffect(() => {
    if (!kioskToken) return;
    fetch(`/api/portal/attendance?kiosk=${encodeURIComponent(kioskToken)}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push(`/login?next=${encodeURIComponent(`/scan?kiosk=${kioskToken}`)}`);
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (data) setCtx(data);
      });
  }, [kioskToken, router]);

  async function submitAction(action: "ENTRY" | "EXIT") {
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/portal/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kioskToken, action }),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to record attendance");
      return;
    }

    setResult({
      action: data.log.action,
      timestamp: data.log.timestamp,
      presence: data.presence,
    });
  }

  if (!kioskToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <QrCode className="h-12 w-12 text-slate-500 mx-auto" />
        <h1 className="text-xl font-bold text-white">No Front-Desk QR Detected</h1>
        <p className="text-sm text-slate-400">
          Please scan the QR code displayed at the gym front desk using your phone camera.
        </p>
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
        >
          Go to Member Portal
        </Link>
      </div>
    );
  }

  if (!ctx) {
    return <div className="p-12 text-center text-slate-400">Verifying front-desk QR code...</div>;
  }

  if (!ctx.kioskValid) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-8 text-center space-y-4">
          <XCircle className="h-12 w-12 text-rose-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">QR Code Expired or Invalid</h1>
          <p className="text-sm text-rose-200">{ctx.kioskError}</p>
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portal
          </Link>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-3xl border border-emerald-500/40 bg-slate-900 p-8 text-center space-y-5 shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              {result.action === "ENTRY" ? "CHECKED IN" : "CHECKED OUT"}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-white">
              {result.action === "ENTRY" ? "Welcome to the Gym!" : "See You Next Session!"}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {ctx.memberName} ({ctx.memberCode})
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1">
            <div className="text-xs text-slate-400">Recorded Timestamp</div>
            <div className="text-base font-semibold text-white">
              {new Date(result.timestamp).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "medium",
              })}
            </div>
            <div className="text-xs text-emerald-400 pt-1">Current Status: {result.presence}</div>
          </div>

          <Link
            href="/portal"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Done — Open Member Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-300">
            <span
              className={`h-2 w-2 rounded-full ${
                ctx.presence === "IN" ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            Currently {ctx.presence === "IN" ? "IN THE GYM" : "OUTSIDE"}
          </div>
          <h1 className="text-2xl font-bold text-white pt-2">{ctx.memberName}</h1>
          <p className="text-xs text-slate-400">
            {ctx.memberCode} • {ctx.branchName}
          </p>
        </div>

        {ctx.lastLog && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-center text-xs text-slate-400">
            Last activity: <strong className="text-white">{ctx.lastLog.action}</strong> at{" "}
            {new Date(ctx.lastLog.timestamp).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}

        <div className="space-y-3">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            Choose Action
          </p>

          <button
            type="button"
            disabled={submitting}
            onClick={() => submitAction("ENTRY")}
            className={`w-full flex items-center justify-between rounded-2xl border p-5 text-left transition-all disabled:opacity-50 ${
              ctx.presence === "OUT"
                ? "border-emerald-500 bg-emerald-500/15 hover:bg-emerald-500/25 shadow-lg shadow-emerald-950/30"
                : "border-slate-800 bg-slate-950/60 hover:border-emerald-500/50"
            }`}
          >
            <div>
              <div className="text-lg font-bold text-emerald-300">ENTRY (Check In)</div>
              <div className="text-xs text-slate-400 mt-0.5">Mark arrival with current timestamp</div>
            </div>
            <LogIn className="h-7 w-7 text-emerald-400" />
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => submitAction("EXIT")}
            className={`w-full flex items-center justify-between rounded-2xl border p-5 text-left transition-all disabled:opacity-50 ${
              ctx.presence === "IN"
                ? "border-amber-500 bg-amber-500/15 hover:bg-amber-500/25 shadow-lg shadow-amber-950/30"
                : "border-slate-800 bg-slate-950/60 hover:border-amber-500/50"
            }`}
          >
            <div>
              <div className="text-lg font-bold text-amber-300">EXIT (Check Out)</div>
              <div className="text-xs text-slate-400 mt-0.5">Mark departure with current timestamp</div>
            </div>
            <LogOut className="h-7 w-7 text-amber-400" />
          </button>
        </div>

        {error && <p className="text-center text-sm text-rose-400">{error}</p>}
      </div>
    </div>
  );
}

export default function ScanPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading scanner...</div>}>
        <ScanContent />
      </Suspense>
    </div>
  );
}
