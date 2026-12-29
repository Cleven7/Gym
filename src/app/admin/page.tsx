"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ClipboardList,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  LogIn,
  LogOut,
  Maximize2,
  Minimize2,
  QrCode,
  RefreshCw,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

interface AdminOverview {
  role: string;
  stats: {
    entriesToday: number;
    exitsToday: number;
    currentlyIn: number;
    currentlyOut: number;
    activeMembers: number;
    totalMembers: number;
    openLeads: number;
  };
  members: Array<{
    id: string;
    memberCode: string;
    fullName: string;
    email: string;
    phone: string;
    status: "ACTIVE" | "FROZEN" | "INACTIVE";
    emergencyName: string | null;
    emergencyPhone: string | null;
    notes: string | null;
    presence: "IN" | "OUT";
    lastTimestamp: string | null;
    lastAction: "ENTRY" | "EXIT" | null;
    waiverSigned: boolean;
  }>;
  attendanceLogs: Array<{
    id: string;
    memberCode: string;
    memberName: string;
    action: "ENTRY" | "EXIT";
    method: string;
    note: string | null;
    timestamp: string;
    currentPresence: "IN" | "OUT";
  }>;
  leads: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
    source: string;
    stage: string;
    notes: string;
  }>;
  latestWaiver: {
    versionNumber: number;
    bodyMarkdown: string;
    contentSha256: string;
  };
  auditLogs: Array<{
    id: string;
    actorName: string;
    action: string;
    entityType: string;
    createdAt: string;
    diff: Record<string, unknown> | null;
  }>;
}

interface KioskQrData {
  branchName: string;
  kioskToken: string;
  scanUrl: string;
  expiresInSeconds: number;
  qrDataUrl: string;
}

type Tab = "desk" | "clients" | "leads" | "audit";

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [kioskQr, setKioskQr] = useState<KioskQrData | null>(null);
  const [qrCountdown, setQrCountdown] = useState(120);
  const [kioskFullscreen, setKioskFullscreen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [tab, setTab] = useState<Tab>("desk");
  const [logFilter, setLogFilter] = useState<"ALL" | "ENTRY" | "EXIT">("ALL");
  const [search, setSearch] = useState("");
  const [banner, setBanner] = useState("");

  const [manualCode, setManualCode] = useState("");
  const [manualNote, setManualNote] = useState("");

  const [newClient, setNewClient] = useState({
    fullName: "",
    email: "",
    phone: "",
    emergencyName: "",
    emergencyPhone: "",
  });

  const [editingClient, setEditingClient] = useState<AdminOverview["members"][number] | null>(null);
  const [waiverDraft, setWaiverDraft] = useState("");

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401 || res.status === 403) {
      router.push("/login?next=/admin");
      return;
    }
    const json: AdminOverview = await res.json();
    setData(json);
    setWaiverDraft((w) => w || json.latestWaiver.bodyMarkdown);
  }, [router]);

  const loadKioskQr = useCallback(async () => {
    const res = await fetch("/api/admin/kiosk-qr");
    if (res.ok) {
      const json: KioskQrData = await res.json();
      setKioskQr(json);
      setQrCountdown(json.expiresInSeconds);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadOverview();
      void loadKioskQr();
    }, 0);
    return () => clearTimeout(t);
  }, [loadOverview, loadKioskQr]);

  useEffect(() => {
    const timer = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          loadKioskQr();
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loadKioskQr]);

  useEffect(() => {
    const poller = setInterval(loadOverview, 15000);
    return () => clearInterval(poller);
  }, [loadOverview]);

  async function handleManualLog(action: "ENTRY" | "EXIT") {
    if (!manualCode.trim()) return;
    const res = await fetch("/api/admin/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberCode: manualCode.trim(), action, note: manualNote }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBanner(json.error ?? "Failed to record attendance");
    } else {
      setBanner(`${action} recorded for ${json.memberName} (${json.memberCode}).`);
      setManualCode("");
      setManualNote("");
      loadOverview();
    }
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_CLIENT", ...newClient }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBanner(json.error ?? "Failed to add client");
    } else {
      setBanner(`Client ${json.memberCode} added.`);
      setNewClient({ fullName: "", email: "", phone: "", emergencyName: "", emergencyPhone: "" });
      loadOverview();
    }
  }

  async function handleSaveClientEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingClient) return;
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "UPDATE_CLIENT",
        memberId: editingClient.id,
        fullName: editingClient.fullName,
        phone: editingClient.phone,
        status: editingClient.status,
        emergencyName: editingClient.emergencyName ?? "",
        emergencyPhone: editingClient.emergencyPhone ?? "",
        notes: editingClient.notes ?? "",
      }),
    });
    if (res.ok) {
      setBanner(`Updated details for ${editingClient.memberCode}.`);
      setEditingClient(null);
      loadOverview();
    }
  }

  async function updateClientStatus(memberId: string, status: "ACTIVE" | "FROZEN" | "INACTIVE") {
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_CLIENT", memberId, status }),
    });
    if (res.ok) {
      setBanner(`Client status updated to ${status}.`);
      loadOverview();
    }
  }

  async function handleLeadStage(leadId: string, stage: string) {
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, stage }),
    });
    loadOverview();
  }

  async function publishWaiver() {
    const res = await fetch("/api/admin/waivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bodyMarkdown: waiverDraft }),
    });
    if (res.ok) {
      setBanner("New immutable waiver version published.");
      loadOverview();
    }
  }

  if (!data) {
    return <div className="min-h-screen bg-slate-950 p-12 text-center text-slate-400">Loading Admin Dashboard...</div>;
  }

  if (kioskFullscreen && kioskQr) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-6">
        <button
          onClick={() => setKioskFullscreen(false)}
          className="fixed top-6 right-6 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
        >
          <Minimize2 className="h-4 w-4" />
          Exit Kiosk View
        </button>

        <div className="space-y-2">
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Front-Desk Check-In &amp; Check-Out
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{kioskQr.branchName}</h1>
          <p className="text-slate-400">Scan with your phone camera to mark Entry or Exit</p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-emerald-500/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={kioskQr.qrDataUrl} alt="Front Desk QR" className="h-72 w-72 sm:h-80 sm:w-80" />
        </div>

        <div className="flex items-center gap-6 text-sm text-slate-300">
          <span>
            In Gym Now: <strong className="text-emerald-400 text-lg">{data.stats.currentlyIn}</strong>
          </span>
          <span>
            Entries Today: <strong className="text-white text-lg">{data.stats.entriesToday}</strong>
          </span>
          <span className="text-slate-400">Refreshes in {qrCountdown}s</span>
        </div>
      </div>
    );
  }

  const isManagerOrOwner = data.role === "OWNER" || data.role === "MANAGER";
  const filteredMembers = data.members.filter(
    (m) =>
      m.fullName.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.toLowerCase().includes(search.toLowerCase()) ||
      m.memberCode.toLowerCase().includes(search.toLowerCase())
  );
  const filteredLogs = data.attendanceLogs.filter((l) =>
    logFilter === "ALL" ? true : l.action === logFilter
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Gym Admin &amp; Front-Desk Dashboard</h1>
            <p className="text-sm text-slate-400">
              Live occupancy, client entry/exit timestamps, and client details • Role: {data.role}
            </p>
          </div>
          <button
            onClick={() => {
              loadOverview();
              loadKioskQr();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Live Data
          </button>
        </div>

        {banner && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200 flex justify-between">
            <span>{banner}</span>
            <button onClick={() => setBanner("")} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Live Entry / Exit / Occupancy Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/40 to-slate-900 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-300">
              <span>Currently In Gym (IN)</span>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">{data.stats.currentlyIn}</div>
            <div className="mt-1 text-xs text-slate-400">Clients currently inside</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Total Entries Today</span>
              <LogIn className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">{data.stats.entriesToday}</div>
            <div className="mt-1 text-xs text-slate-400">Check-ins recorded today</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Currently Out (OUT)</span>
              <LogOut className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">{data.stats.currentlyOut}</div>
            <div className="mt-1 text-xs text-slate-400">{data.stats.exitsToday} exits logged today</div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Active Clients</span>
              <UserCheck className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">{data.stats.activeMembers}</div>
            <div className="mt-1 text-xs text-slate-400">
              {data.stats.totalMembers} total • {data.stats.openLeads} open leads
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: "desk" as const, label: "Front-Desk QR & Entry/Exit Logs", icon: QrCode },
            { id: "clients" as const, label: "Client Details", icon: Users },
            { id: "leads" as const, label: "Leads & Waiver", icon: FileText },
            ...(isManagerOrOwner
              ? [{ id: "audit" as const, label: "Audit Logs", icon: ClipboardList }]
              : []),
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-emerald-500 text-slate-950 font-semibold"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: FRONT-DESK QR + ENTRY/EXIT LOGS */}
        {tab === "desk" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 flex flex-col items-center text-center space-y-4">
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                    <QrCode className="h-4 w-4 text-emerald-400" />
                    Front-Desk QR (Client Scans This)
                  </span>
                  <button
                    onClick={() => setKioskFullscreen(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Full Screen
                  </button>
                </div>

                {kioskQr ? (
                  <div className="rounded-2xl bg-white p-4 shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={kioskQr.qrDataUrl} alt="Front Desk Kiosk QR" className="h-56 w-56" />
                  </div>
                ) : (
                  <div className="h-56 w-56 rounded-2xl bg-slate-800 animate-pulse" />
                )}

                <p className="text-xs text-slate-400">
                  Client scans this QR on their phone and chooses <strong className="text-white">Entry</strong> or{" "}
                  <strong className="text-white">Exit</strong>. Auto-refreshes in {qrCountdown}s.
                </p>

                {kioskQr && (
                  <div className="flex flex-wrap justify-center gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(kioskQr.scanUrl);
                        setCopiedUrl(true);
                        setTimeout(() => setCopiedUrl(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedUrl ? "Copied Scan URL!" : "Copy Scan URL"}
                    </button>
                    <a
                      href={kioskQr.scanUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Test Scan Page
                    </a>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
                <h3 className="text-sm font-bold text-white">Manual Front-Desk Entry / Exit</h3>
                <p className="text-xs text-slate-400">
                  Use if a client forgot their phone. Logs immediately with staff audit trail.
                </p>
                <input
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Client Code (e.g. PF-1001)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
                <input
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="Optional note (e.g. Phone battery dead)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleManualLog("ENTRY")}
                    className="rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Log ENTRY
                  </button>
                  <button
                    type="button"
                    onClick={() => handleManualLog("EXIT")}
                    className="rounded-xl border border-amber-500/50 bg-amber-500/15 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                  >
                    Log EXIT
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity className="h-5 w-5 text-emerald-400" />
                  Live Entry &amp; Exit Timestamps
                </h2>
                <div className="flex gap-1.5">
                  {(["ALL", "ENTRY", "EXIT"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setLogFilter(f)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        logFilter === f
                          ? "bg-emerald-500 text-slate-950"
                          : "bg-slate-950 text-slate-400 hover:text-white"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {filteredLogs.map((l) => (
                  <div
                    key={l.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm"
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
                      <div>
                        <div className="font-semibold text-white">
                          {l.memberName}{" "}
                          <span className="ml-1 font-mono text-xs text-slate-400">{l.memberCode}</span>
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(l.timestamp).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "medium",
                          })}{" "}
                          • {l.method}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        l.currentPresence === "IN"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      Now: {l.currentPresence}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CLIENT DETAILS DIRECTORY */}
        {tab === "clients" && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateClient}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-white">Add New Client</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  required
                  placeholder="Full Name *"
                  value={newClient.fullName}
                  onChange={(e) => setNewClient({ ...newClient, fullName: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  type="email"
                  placeholder="Email *"
                  value={newClient.email}
                  onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Phone *"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <input
                  placeholder="Emergency Contact"
                  value={newClient.emergencyName}
                  onChange={(e) => setNewClient({ ...newClient, emergencyName: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Add Client
                </button>
              </div>
            </form>

            {editingClient && (
              <form
                onSubmit={handleSaveClientEdit}
                className="rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white">
                    Edit Client: {editingClient.fullName} ({editingClient.memberCode})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingClient(null)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    required
                    value={editingClient.fullName}
                    onChange={(e) => setEditingClient({ ...editingClient, fullName: e.target.value })}
                    placeholder="Full Name"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    required
                    value={editingClient.phone}
                    onChange={(e) => setEditingClient({ ...editingClient, phone: e.target.value })}
                    placeholder="Phone"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    value={editingClient.emergencyName ?? ""}
                    onChange={(e) => setEditingClient({ ...editingClient, emergencyName: e.target.value })}
                    placeholder="Emergency Contact Name"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    value={editingClient.emergencyPhone ?? ""}
                    onChange={(e) => setEditingClient({ ...editingClient, emergencyPhone: e.target.value })}
                    placeholder="Emergency Phone"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    value={editingClient.notes ?? ""}
                    onChange={(e) => setEditingClient({ ...editingClient, notes: e.target.value })}
                    placeholder="Front-Desk Notes"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-slate-950"
                >
                  Save Client Details
                </button>
              </form>
            )}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h2 className="text-lg font-bold text-white">Client Directory ({filteredMembers.length})</h2>
                <div className="relative">
                  <Search className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, phone, PF code..."
                    className="rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-4 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400">
                      <th className="py-2.5 pr-4">Code</th>
                      <th className="py-2.5 pr-4">Client</th>
                      <th className="py-2.5 pr-4">Presence</th>
                      <th className="py-2.5 pr-4">Emergency Contact</th>
                      <th className="py-2.5 pr-4">Last Timestamp</th>
                      <th className="py-2.5">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredMembers.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3 pr-4 font-mono text-emerald-400">{m.memberCode}</td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-white">{m.fullName}</div>
                          <div className="text-xs text-slate-400">
                            {m.phone} • {m.email}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              m.presence === "IN"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {m.presence}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-300">
                          {m.emergencyName ? `${m.emergencyName} (${m.emergencyPhone})` : "—"}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-400">
                          {m.lastTimestamp ? (
                            <>
                              <span className="text-slate-200 font-medium">{m.lastAction}</span>{" "}
                              {new Date(m.lastTimestamp).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3 flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => setEditingClient(m)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                          >
                            <Edit3 className="h-3 w-3" />
                            Edit
                          </button>
                          <select
                            value={m.status}
                            onChange={(e) =>
                              updateClientStatus(m.id, e.target.value as "ACTIVE" | "FROZEN" | "INACTIVE")
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                          >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="FROZEN">FROZEN</option>
                            <option value="INACTIVE">INACTIVE</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LEADS & WAIVER */}
        {tab === "leads" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
              <h2 className="text-lg font-bold text-white mb-2">Visit &amp; Trial Inquiries</h2>
              {data.leads.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <div>
                    <div className="font-semibold text-white">{l.fullName}</div>
                    <div className="text-xs text-slate-400">
                      {l.email} • {l.phone} • {l.source}
                    </div>
                    <div className="text-xs text-slate-300 mt-1">{l.notes}</div>
                  </div>
                  <select
                    value={l.stage}
                    onChange={(e) => handleLeadStage(l.id, e.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="TRIAL_BOOKED">TRIAL_BOOKED</option>
                    <option value="CONVERTED">CONVERTED</option>
                    <option value="LOST">LOST</option>
                  </select>
                </div>
              ))}
            </div>

            {isManagerOrOwner && (
              <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    Digital Waiver (v{data.latestWaiver.versionNumber})
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400">
                    SHA256: {data.latestWaiver.contentSha256.slice(0, 12)}…
                  </span>
                </div>
                <textarea
                  rows={10}
                  value={waiverDraft}
                  onChange={(e) => setWaiverDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs text-slate-200 leading-relaxed"
                />
                <button
                  type="button"
                  onClick={publishWaiver}
                  className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Publish New Immutable Version (v{data.latestWaiver.versionNumber + 1})
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: AUDIT LOGS */}
        {tab === "audit" && isManagerOrOwner && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white mb-2">Operations Audit Trail</h2>
            {data.auditLogs.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-emerald-400">{a.action}</span>
                  <span className="ml-2 text-slate-300">by {a.actorName}</span>
                  {a.diff && <span className="ml-2 font-mono text-slate-500">{JSON.stringify(a.diff)}</span>}
                </div>
                <span className="text-slate-500">{new Date(a.createdAt).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
