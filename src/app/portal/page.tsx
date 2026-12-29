"use client";

import { useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  Clock,
  LogIn,
  LogOut,
  QrCode,
  ShieldCheck,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

interface PortalSummary {
  user: { id: string; email: string; fullName: string; phone: string; role: string };
  member: {
    id: string;
    memberCode: string;
    status: string;
    emergencyName: string | null;
    emergencyPhone: string | null;
  };
  branch: { name: string; address: string } | null;
  presence: "IN" | "OUT";
  attendanceLogs: Array<{
    id: string;
    action: "ENTRY" | "EXIT";
    method: string;
    timestamp: string;
  }>;
  waiverSigned: boolean;
}

function PortalContent() {
  const router = useRouter();
  const [data, setData] = useState<PortalSummary | null>(null);
  const [scanInput, setScanInput] = useState("");
  const [msg, setMsg] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ phone: "", emergencyName: "", emergencyPhone: "" });

  const loadSummary = useCallback(async () => {
    const res = await fetch("/api/portal/summary");
    if (res.status === 401 || res.status === 404) {
      router.push("/login?next=/portal");
      return;
    }
    const json: PortalSummary = await res.json();
    setData(json);
    setProfileForm({
      phone: json.user.phone ?? "",
      emergencyName: json.member.emergencyName ?? "",
      emergencyPhone: json.member.emergencyPhone ?? "",
    });
  }, [router]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSummary();
    }, 0);
    return () => clearTimeout(t);
  }, [loadSummary]);

  function handleOpenScanLink(e: React.FormEvent) {
    e.preventDefault();
    const raw = scanInput.trim();
    if (!raw) return;
    if (raw.includes("kiosk=")) {
      const url = new URL(raw.startsWith("http") ? raw : `http://localhost${raw.startsWith("/") ? "" : "/"}${raw}`);
      const kiosk = url.searchParams.get("kiosk");
      if (kiosk) {
        router.push(`/scan?kiosk=${encodeURIComponent(kiosk)}`);
        return;
      }
    }
    router.push(`/scan?kiosk=${encodeURIComponent(raw)}`);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/portal/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setMsg("Contact details updated!");
      setEditingProfile(false);
      loadSummary();
    }
  }

  if (!data) {
    return <div className="p-12 text-center text-slate-400">Loading your member portal...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Welcome, {data.user.fullName}</h1>
          <p className="text-sm text-slate-400">
            Client ID <span className="font-mono text-emerald-400">{data.member.memberCode}</span> •{" "}
            {data.branch?.name}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
              data.presence === "IN"
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-slate-700 bg-slate-900 text-slate-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                data.presence === "IN" ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            {data.presence === "IN" ? "CURRENTLY IN GYM" : "CURRENTLY OUTSIDE"}
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300">
            {data.member.status}
          </span>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg("")} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Scan Front-Desk QR + Client Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-2 font-bold text-white text-lg">
              <QrCode className="h-5 w-5 text-emerald-400" />
              <span>Front-Desk Entry / Exit</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scan the QR code displayed at the front desk with your phone camera to choose{" "}
              <strong className="text-white">Entry</strong> or <strong className="text-white">Exit</strong>.
              Or paste the desk QR link/token below:
            </p>
            <form onSubmit={handleOpenScanLink} className="space-y-2.5">
              <input
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Paste desk QR link or PFK1... token"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Open Entry / Exit Screen
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-white flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-400" />
                Client Profile
              </h2>
              <button
                type="button"
                onClick={() => setEditingProfile(!editingProfile)}
                className="text-xs text-emerald-400 hover:underline"
              >
                {editingProfile ? "Cancel" : "Edit"}
              </button>
            </div>

            {editingProfile ? (
              <form onSubmit={saveProfile} className="space-y-3">
                <input
                  required
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="Phone"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={profileForm.emergencyName}
                  onChange={(e) => setProfileForm({ ...profileForm, emergencyName: e.target.value })}
                  placeholder="Emergency Contact Name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={profileForm.emergencyPhone}
                  onChange={(e) => setProfileForm({ ...profileForm, emergencyPhone: e.target.value })}
                  placeholder="Emergency Phone"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-500 py-2 text-xs font-semibold text-slate-950"
                >
                  Save Contact Details
                </button>
              </form>
            ) : (
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Email</span>
                  <span className="text-white">{data.user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Phone</span>
                  <span className="text-white">{data.user.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Emergency Contact</span>
                  <span className="text-white">
                    {data.member.emergencyName ? `${data.member.emergencyName} (${data.member.emergencyPhone})` : "—"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pt-2 text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Waiver &amp; PAR-Q: {data.waiverSigned ? "Signed" : "Pending"}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Entry/Exit Timestamp History */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-emerald-400" />
              Your Entry &amp; Exit Timestamps
            </h2>
            {data.attendanceLogs.length === 0 ? (
              <p className="text-sm text-slate-400">No entries or exits recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data.attendanceLogs.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      {l.action === "ENTRY" ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                          <LogIn className="h-3.5 w-3.5" />
                          ENTRY
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                          <LogOut className="h-3.5 w-3.5" />
                          EXIT
                        </span>
                      )}
                      <span className="text-slate-300">
                        {new Date(l.timestamp).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "medium",
                        })}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">{l.method}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PortalPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading portal...</div>}>
        <PortalContent />
      </Suspense>
    </div>
  );
}
