"use client";

import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Check, FileCheck2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";

interface Waiver {
  id: string;
  templateName: string;
  versionNumber: number;
  bodyMarkdown: string;
}

function JoinWizard() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [waiver, setWaiver] = useState<Waiver | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMinor, setIsMinor] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    dob: "",
    emergencyName: "",
    emergencyPhone: "",
    guardianName: "",
    marketingOptIn: false,
    waiverAccepted: false,
    parqFlagged: false,
    signatureText: "",
  });

  useEffect(() => {
    fetch("/api/public")
      .then((r) => r.json())
      .then((data) => {
        setWaiver(data.waiver ?? null);
      });
  }, []);

  async function handleCompleteRegistration(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Could not complete registration");
      return;
    }

    router.push("/portal?welcome=1");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center justify-center gap-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        {[
          { n: 1, label: "1. Client Details" },
          { n: 2, label: "2. Digital Waiver & Activate" },
        ].map((item) => (
          <div
            key={item.n}
            className={`flex items-center gap-2 text-xs sm:text-sm font-semibold ${
              step === item.n
                ? "text-emerald-400"
                : step > item.n
                  ? "text-slate-300"
                  : "text-slate-500"
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                step > item.n
                  ? "bg-emerald-500 text-slate-950"
                  : step === item.n
                    ? "border border-emerald-400 text-emerald-400"
                    : "border border-slate-700 text-slate-500"
              }`}
            >
              {step > item.n ? <Check className="h-3.5 w-3.5" /> : item.n}
            </span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Client Registration</h1>
            <p className="text-sm text-slate-400 mt-1">
              Create your profile to receive your Member Code and scan in &amp; out at the front desk.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Full Legal Name *"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="email"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              placeholder="Mobile Number (+91 ...) *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="password"
              placeholder="Create Password (min 6 chars) *"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Date of Birth (Optional)</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => {
                  const dobVal = e.target.value;
                  setForm({ ...form, dob: dobVal });
                  setIsMinor(
                    Boolean(dobVal) &&
                      (Date.now() - new Date(dobVal).getTime()) / (365.25 * 86400000) < 18
                  );
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Emergency Contact *</label>
                <input
                  required
                  placeholder="Name"
                  value={form.emergencyName}
                  onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Emergency Phone *</label>
                <input
                  required
                  placeholder="Phone"
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>

          {isMinor && (
            <input
              required
              placeholder="Parent / Legal Guardian Full Name (Required for under 18) *"
              value={form.guardianName}
              onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
              className="w-full rounded-xl border border-amber-500/50 bg-amber-950/20 px-4 py-2.5 text-sm text-white"
            />
          )}

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <button
            type="button"
            onClick={() => {
              if (
                !form.fullName ||
                !form.email ||
                !form.phone ||
                form.password.length < 6 ||
                !form.emergencyName ||
                !form.emergencyPhone
              ) {
                setError("Please fill all required account & emergency contact fields.");
                return;
              }
              setError("");
              setStep(2);
            }}
            className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Continue to Digital Waiver →
          </button>
        </div>
      )}

      {step === 2 && (
        <form
          onSubmit={handleCompleteRegistration}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-emerald-400" />
              {waiver?.templateName ?? "Liability Waiver & PAR-Q"}
            </h2>
            <span className="text-xs text-slate-400">v{waiver?.versionNumber ?? 1}</span>
          </div>

          <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-300 whitespace-pre-line">
            {waiver?.bodyMarkdown}
          </div>

          <label className="flex items-start gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.parqFlagged}
              onChange={(e) => setForm({ ...form, parqFlagged: e.target.checked })}
              className="mt-1 rounded border-slate-700 bg-slate-950"
            />
            <span>I have a medical condition or injury the gym staff should know about.</span>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-white font-medium cursor-pointer">
            <input
              required
              type="checkbox"
              checked={form.waiverAccepted}
              onChange={(e) => setForm({ ...form, waiverAccepted: e.target.checked })}
              className="mt-1 rounded border-slate-700 bg-slate-950"
            />
            <span>I have read and agree to the Liability Waiver &amp; Club Terms.</span>
          </label>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Typed Electronic Signature (type your full name) *
            </label>
            <input
              required
              placeholder={form.fullName || "Type your full name"}
              value={form.signatureText}
              onChange={(e) => setForm({ ...form, signatureText: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-serif italic text-emerald-300"
            />
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm text-slate-300 hover:bg-slate-800"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading ? "Activating Account..." : "Complete Registration →"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function JoinPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading registration...</div>}>
        <JoinWizard />
      </Suspense>
    </div>
  );
}
