"use client";

import { Dumbbell, Flame, HeartPulse, Shield, Sparkles, Trophy, Zap } from "lucide-react";

const PROGRAM_PALETTES: Record<string, { accent: string; glow: string; badge: string }> = {
  "Strength Training": { accent: "#39ff14", glow: "rgba(57,255,20,0.32)", badge: "POWER" },
  Bodybuilding: { accent: "#22d3ee", glow: "rgba(34,211,238,0.3)", badge: "HYPERTROPHY" },
  CrossFit: { accent: "#f97316", glow: "rgba(249,115,22,0.3)", badge: "METCON" },
  "Personal Training": { accent: "#a855f7", glow: "rgba(168,85,247,0.3)", badge: "1-ON-1" },
  "Weight Loss": { accent: "#ef4444", glow: "rgba(239,68,68,0.3)", badge: "SHRED" },
  "Yoga & Flexibility": { accent: "#10b981", glow: "rgba(16,185,129,0.3)", badge: "MOBILITY" },
};

export function ProgramVisual({ title }: { title: string }) {
  const p = PROGRAM_PALETTES[title] ?? PROGRAM_PALETTES["Strength Training"];
  const Icon =
    title === "CrossFit"
      ? Flame
      : title === "Weight Loss"
        ? Zap
        : title === "Yoga & Flexibility"
          ? HeartPulse
          : title === "Personal Training"
            ? Trophy
            : Dumbbell;

  return (
    <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[#090b0f] border border-white/10">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 70% 30%, ${p.glow}, transparent 65%), linear-gradient(135deg, #111318 0%, #050505 100%)`,
        }}
      />
      {/* 3D Perspective Grid Floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          transform: "perspective(220px) rotateX(55deg)",
          transformOrigin: "bottom",
        }}
      />
      {/* 3D Floating Emblem */}
      <div className="relative z-10 flex h-full items-center justify-between px-6">
        <span
          className="rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase"
          style={{ borderColor: p.accent, color: p.accent, backgroundColor: "rgba(0,0,0,0.65)" }}
        >
          {p.badge}
        </span>
        <div
          className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/15 bg-black/60 shadow-2xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6"
          style={{ boxShadow: `0 18px 40px -10px ${p.glow}` }}
        >
          <Icon className="h-10 w-10" style={{ color: p.accent }} />
        </div>
      </div>
    </div>
  );
}

export function TrainerVisual({ initials, accent = "#39ff14" }: { initials: string; accent?: string }) {
  return (
    <div className="relative h-56 w-full overflow-hidden rounded-2xl bg-[#0a0c10] border border-white/10">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 25%, ${accent}33, transparent 70%), linear-gradient(180deg, #14171f 0%, #050505 100%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col items-center justify-center">
        <div
          className="flex h-24 w-24 items-center justify-center rounded-full border-2 bg-black/70 text-2xl font-black tracking-wider text-white shadow-2xl"
          style={{ borderColor: accent, boxShadow: `0 0 35px ${accent}40` }}
        >
          {initials}
        </div>
        <div className="mt-3 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-400">
          <Shield className="h-3 w-3" style={{ color: accent }} />
          CERTIFIED PRO
        </div>
      </div>
    </div>
  );
}

export function GalleryVisual({ tag, title, gradient }: { tag: string; title: string; gradient: string }) {
  return (
    <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#08090c]">
      <div className="absolute inset-0 opacity-85" style={{ background: gradient }} />
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="relative z-10 flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-black/70 border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#39ff14]">
            {tag}
          </span>
          <Sparkles className="h-4 w-4 text-white/60" />
        </div>
        <div>
          <h4 className="text-lg font-extrabold text-white tracking-tight">{title}</h4>
          <p className="text-xs text-zinc-300 mt-0.5">PulseForge Athletic Facility</p>
        </div>
      </div>
    </div>
  );
}
