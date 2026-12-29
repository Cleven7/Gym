"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Video,
  X,
} from "lucide-react";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { CustomCursor } from "@/components/CustomCursor";
import { FitnessLoader } from "@/components/FitnessLoader";
import { GalleryVisual, ProgramVisual, TrainerVisual } from "@/components/FitnessVisuals";
import { Hero3DCenterpiece } from "@/components/Hero3DCenterpiece";
import { Navbar } from "@/components/Navbar";
import { TiltCard } from "@/components/TiltCard";

gsap.registerPlugin(ScrollTrigger);

const PROGRAMS = [
  {
    title: "Strength Training",
    desc: "Periodized barbell squats, deadlifts, and presses built to maximize raw force and bone density.",
  },
  {
    title: "Bodybuilding",
    desc: "Targeted hypertrophy splits, time-under-tension protocols, and sculpted muscular symmetry.",
  },
  {
    title: "CrossFit",
    desc: "High-output metabolic conditioning combining Olympic lifts, gymnastics, and turf sled sprints.",
  },
  {
    title: "Personal Training",
    desc: "1-on-1 biomechanics coaching, custom programming, and weekly body-composition tracking.",
  },
  {
    title: "Weight Loss",
    desc: "Science-backed fat-loss circuits paired with sustainable metabolic conditioning and habit coaching.",
  },
  {
    title: "Yoga & Flexibility",
    desc: "Athletic mobility flows, deep fascia release, and breathwork for injury-proof recovery.",
  },
];

const PLANS = [
  {
    name: "BASIC",
    monthly: 1999,
    yearly: 19990,
    tagline: "Essential floor access for independent lifters.",
    features: ["Gym Access", "Basic Equipment", "Locker Facility"],
    highlighted: false,
  },
  {
    name: "PRO",
    monthly: 3499,
    yearly: 34990,
    tagline: "Complete strength, classes & coaching assessments.",
    features: ["Full Gym Access", "Personal Training Sessions", "Fitness Assessment", "Group Classes"],
    highlighted: true,
  },
  {
    name: "ELITE",
    monthly: 5999,
    yearly: 59990,
    tagline: "All-inclusive concierge training & custom nutrition.",
    features: ["Unlimited Gym Access", "Dedicated Personal Trainer", "Custom Diet Plan", "Priority Facilities"],
    highlighted: false,
  },
];

const TRAINERS = [
  {
    name: "Vikram Mehta",
    initials: "VM",
    role: "Head Strength & Power Coach",
    experience: "12+ Years Experience",
    accent: "#39ff14",
  },
  {
    name: "Arjun Nair",
    initials: "AN",
    role: "CrossFit & MetCon Specialist",
    experience: "9+ Years Experience",
    accent: "#22d3ee",
  },
  {
    name: "Meera Krishnan",
    initials: "MK",
    role: "Mobility, Yoga & Recovery Lead",
    experience: "8+ Years Experience",
    accent: "#a855f7",
  },
  {
    name: "Raghavendra Rao",
    initials: "RR",
    role: "Bodybuilding & Physique Coach",
    experience: "10+ Years Experience",
    accent: "#f97316",
  },
];

const GALLERY_ITEMS = [
  {
    tag: "STRENGTH FLOOR",
    title: "Calibrated Olympic Power Racks",
    gradient: "linear-gradient(135deg, #064e3b 0%, #111318 65%, #050505 100%)",
  },
  {
    tag: "EQUIPMENT",
    title: "Precision Hex Dumbbell Wall",
    gradient: "linear-gradient(135deg, #164e63 0%, #111318 65%, #050505 100%)",
  },
  {
    tag: "CONDITIONING",
    title: "30m Sled & Kettlebell Turf",
    gradient: "linear-gradient(135deg, #14532d 0%, #09090b 70%, #050505 100%)",
  },
  {
    tag: "RECOVERY",
    title: "Contrast Sauna & Ice Zone",
    gradient: "linear-gradient(135deg, #3b0764 0%, #111318 65%, #050505 100%)",
  },
  {
    tag: "ACCESS TECH",
    title: "Smart QR Entry & Exit Kiosk",
    gradient: "linear-gradient(135deg, #065f46 0%, #0f172a 70%, #050505 100%)",
  },
  {
    tag: "TRANSFORMATION",
    title: "12-Week Athletic Conditioning",
    gradient: "linear-gradient(135deg, #7c2d12 0%, #111318 65%, #050505 100%)",
  },
];

const TESTIMONIALS = [
  {
    name: "Rohan Sharma",
    initials: "RS",
    result: "Lost 14 kg • +45 kg Deadlift",
    quote: "The neon-lit strength floor and structured coaching completely transformed my consistency.",
  },
  {
    name: "Kavya Menon",
    initials: "KM",
    result: "6-Month Transformation",
    quote: "Scanning in at the front desk takes 2 seconds, and the coaches push you past every plateau.",
  },
  {
    name: "Siddharth Iyer",
    initials: "SI",
    result: "Elite Athlete Member",
    quote: "World-class calibrated plates, zero clutter, and an atmosphere that makes you want to train.",
  },
  {
    name: "Tara Desai",
    initials: "TD",
    result: "CrossFit & Mobility",
    quote: "Best gym architecture in Bengaluru. The turf zone and recovery sessions are unmatched.",
  },
];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [billing, setBilling] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    fitnessGoal: "Strength & Muscle",
    membershipPlan: "PRO",
  });
  const [formStatus, setFormStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
        gsap.from(section, {
          opacity: 0,
          y: 36,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
          },
        });
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormStatus("submitting");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        notes: `Goal: ${form.fitnessGoal} | Plan: ${form.membershipPlan} (${billing})`,
        source: "WEBSITE_HERO_FORM",
      }),
    });
    if (res.ok) {
      setFormStatus("sent");
      setForm({ ...form, fullName: "", email: "", phone: "" });
    } else {
      setFormStatus("error");
    }
  }

  return (
    <div ref={pageRef} className="min-h-screen bg-[#050505] text-white selection:bg-[#39ff14]/30">
      <FitnessLoader />
      <CustomCursor />
      <Navbar />

      {/* 2. FULL-SCREEN IMMERSIVE 3D HERO SECTION */}
      <section className="relative min-h-[90vh] w-full overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,_rgba(57,255,20,0.12),_transparent_55%),_#050505]">
        <div className="mx-auto grid min-h-[88vh] max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
            className="lg:col-span-6 space-y-6 z-10"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#39ff14]/40 bg-[#39ff14]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#39ff14]">
              <Sparkles className="h-3.5 w-3.5" />
              NEXT-GEN ATHLETIC CLUB
            </div>

            <h1 className="text-5xl font-black tracking-tighter text-white sm:text-7xl leading-[0.95] neon-text-glow">
              BUILD YOUR{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#39ff14] to-emerald-300">
                STRONGEST
              </span>{" "}
              SELF.
            </h1>

            <p className="max-w-xl text-base sm:text-xl text-zinc-300 font-medium leading-relaxed">
              Push Beyond Limits. Transform Your Body. Own Your Strength.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#39ff14] px-7 py-4 text-sm font-black uppercase tracking-wider text-black shadow-[0_0_32px_rgba(57,255,20,0.45)] hover:bg-[#52ff33] transition-all"
              >
                START YOUR JOURNEY
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#memberships"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-4 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-md hover:border-[#39ff14]/60 transition-all"
              >
                EXPLORE MEMBERSHIPS
              </a>
            </div>
          </motion.div>

          <div className="lg:col-span-6 relative">
            <Hero3DCenterpiece />
          </div>
        </div>
      </section>

      {/* 3. ABOUT SECTION WITH ANIMATED COUNTERS */}
      <section id="about" className="reveal-section mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
              Our Philosophy
            </span>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              MORE THAN JUST A GYM.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
              PulseForge merges championship-grade strength equipment, biomechanics coaching, and seamless smart QR
              check-in technology into one high-voltage training sanctuary. Every square foot is engineered for peak
              human performance.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-xl border border-[#39ff14]/40 bg-[#39ff14]/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#39ff14] hover:bg-[#39ff14]/20"
              >
                Digital Member Onboarding →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {[
              { value: 500, label: "Active Members" },
              { value: 20, label: "Expert Trainers" },
              { value: 50, label: "Fitness Programs" },
              { value: 10, label: "Years of Excellence" },
            ].map((stat) => (
              <TiltCard
                key={stat.label}
                className="glass-panel rounded-2xl p-6 hover:border-[#39ff14]/40 transition-colors"
              >
                <div className="text-4xl sm:text-5xl font-black text-[#39ff14]">
                  <AnimatedCounter target={stat.value} />
                </div>
                <div className="mt-2 text-xs font-bold uppercase tracking-widest text-zinc-400">
                  {stat.label}
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PROGRAMS & TRAINING (6 INTERACTIVE 3D TILT CARDS) */}
      <section id="programs" className="reveal-section border-t border-white/10 bg-[#090b0f]">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-12 flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
              Programs &amp; Training
            </span>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              ENGINEERED FOR EVERY GOAL.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PROGRAMS.map((prog) => (
              <TiltCard
                key={prog.title}
                className="group glass-panel rounded-3xl p-5 flex flex-col justify-between hover:border-[#39ff14]/45"
              >
                <div>
                  <ProgramVisual title={prog.title} />
                  <h3 className="mt-5 text-xl font-extrabold text-white">{prog.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{prog.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProgram(prog.title)}
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#39ff14] hover:underline"
                >
                  Explore More
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 5. MEMBERSHIP PLANS WITH MONTHLY / YEARLY TOGGLE */}
      <section id="memberships" className="reveal-section mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="flex flex-col items-center text-center space-y-4 mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
            Memberships
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            CHOOSE YOUR TIER.
          </h2>

          {/* Interactive Monthly / Yearly Toggle */}
          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111318] p-1.5">
            <button
              type="button"
              onClick={() => setBilling("MONTHLY")}
              className={`rounded-xl px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                billing === "MONTHLY" ? "bg-[#39ff14] text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("YEARLY")}
              className={`rounded-xl px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                billing === "YEARLY" ? "bg-[#39ff14] text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Yearly <span className="ml-1 text-[10px] opacity-80">(2 Months Free)</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => {
            const price = billing === "MONTHLY" ? plan.monthly : plan.yearly;
            return (
              <TiltCard
                key={plan.name}
                className={`rounded-3xl p-7 flex flex-col justify-between border transition-all ${
                  plan.highlighted
                    ? "border-[#39ff14]/70 bg-gradient-to-b from-[#39ff14]/10 via-[#111318] to-[#08090c] shadow-[0_0_50px_rgba(57,255,20,0.14)]"
                    : "glass-panel"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black tracking-wider text-white">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-[#39ff14] px-3 py-0.5 text-[10px] font-black uppercase text-black">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-zinc-400">{plan.tagline}</p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-white">{formatINR(price)}</span>
                    <span className="text-xs uppercase tracking-wider text-zinc-400">
                      / {billing === "MONTHLY" ? "month" : "year"}
                    </span>
                  </div>

                  <ul className="mt-7 space-y-3 text-sm text-zinc-200">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#39ff14]/15 text-[#39ff14]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#register"
                  onClick={() => setForm((prev) => ({ ...prev, membershipPlan: plan.name }))}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-black uppercase tracking-widest transition-all ${
                    plan.highlighted
                      ? "bg-[#39ff14] text-black hover:bg-[#52ff33] shadow-[0_0_24px_rgba(57,255,20,0.35)]"
                      : "border border-white/15 bg-white/5 text-white hover:border-[#39ff14]/50"
                  }`}
                >
                  Select {plan.name}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* 6. TRAINERS SECTION */}
      <section id="trainers" className="reveal-section border-t border-white/10 bg-[#090b0f]">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
              Elite Coaching
            </span>
            <h2 className="mt-2 text-4xl sm:text-5xl font-black tracking-tight text-white">
              MEET THE TRAINERS.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRAINERS.map((t) => (
              <TiltCard key={t.name} className="glass-panel rounded-3xl p-4 hover:border-[#39ff14]/40">
                <TrainerVisual initials={t.initials} accent={t.accent} />
                <div className="mt-4 px-1 pb-2">
                  <h3 className="text-lg font-extrabold text-white">{t.name}</h3>
                  <p className="text-xs font-semibold text-[#39ff14] mt-0.5">{t.role}</p>
                  <p className="text-xs text-zinc-400 mt-1.5">{t.experience}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 7. 3D GYM GALLERY */}
      <section id="gallery" className="reveal-section mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
            3D Facility Tour
          </span>
          <h2 className="mt-2 text-4xl sm:text-5xl font-black tracking-tight text-white">
            INSIDE PULSEFORGE.
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="text-left focus:outline-none"
            >
              <TiltCard className="rounded-2xl hover:shadow-[0_0_35px_rgba(57,255,20,0.18)]">
                <GalleryVisual tag={item.tag} title={item.title} gradient={item.gradient} />
              </TiltCard>
            </button>
          ))}
        </div>
      </section>

      {/* 8. TESTIMONIALS HORIZONTAL CAROUSEL */}
      <section className="reveal-section border-t border-white/10 bg-[#090b0f] py-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
            Transformations
          </span>
          <h2 className="mt-2 text-4xl font-black tracking-tight text-white">MEMBER STORIES.</h2>
        </div>

        <div className="animate-marquee gap-6 px-4">
          {[...TESTIMONIALS, ...TESTIMONIALS].map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="glass-panel w-[340px] shrink-0 rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center gap-1 text-[#39ff14]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#39ff14]" />
                ))}
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#39ff14]/20 text-xs font-black text-[#39ff14]">
                  {item.initials}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{item.name}</div>
                  <div className="text-xs text-zinc-400">{item.result}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. CONTACT & REGISTRATION + GOOGLE MAPS */}
      <section id="register" className="reveal-section mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 glass-panel rounded-3xl p-8 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#39ff14]">
                Start Today
              </span>
              <h2 className="mt-2 text-3xl font-black text-white">MEMBERSHIP REGISTRATION</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Submit your details or{" "}
                <Link href="/join" className="text-[#39ff14] underline">
                  complete instant digital waiver onboarding
                </Link>
                .
              </p>
            </div>

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <input
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#39ff14] focus:outline-none"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#39ff14] focus:outline-none"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#39ff14] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={form.fitnessGoal}
                  onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/70 px-4 py-3 text-sm text-white focus:border-[#39ff14] focus:outline-none"
                >
                  <option>Strength &amp; Muscle</option>
                  <option>Fat Loss &amp; Conditioning</option>
                  <option>CrossFit Performance</option>
                  <option>Mobility &amp; Yoga</option>
                </select>
                <select
                  value={form.membershipPlan}
                  onChange={(e) => setForm({ ...form, membershipPlan: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/70 px-4 py-3 text-sm text-white focus:border-[#39ff14] focus:outline-none"
                >
                  <option value="BASIC">BASIC Plan</option>
                  <option value="PRO">PRO Plan</option>
                  <option value="ELITE">ELITE Plan</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={formStatus === "submitting"}
                className="w-full rounded-xl bg-[#39ff14] py-3.5 text-xs font-black uppercase tracking-widest text-black shadow-[0_0_24px_rgba(57,255,20,0.35)] hover:bg-[#52ff33] disabled:opacity-50"
              >
                {formStatus === "submitting" ? "Submitting..." : "Submit Registration Inquiry"}
              </button>
              {formStatus === "sent" && (
                <p className="text-sm text-[#39ff14]">
                  Inquiry received! Our team will contact you shortly.
                </p>
              )}
              {formStatus === "error" && (
                <p className="text-sm text-rose-400">Please check your name, email, and phone number.</p>
              )}
            </form>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="overflow-hidden rounded-3xl border border-white/10 h-72 bg-[#111318]">
              <iframe
                title="PulseForge Gym Location"
                src="https://www.google.com/maps?q=Indiranagar,Bengaluru&output=embed"
                className="h-full w-full grayscale invert contrast-125 opacity-85"
                loading="lazy"
              />
            </div>

            <div className="glass-panel rounded-3xl p-6 grid gap-4 sm:grid-cols-2 text-sm">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <MapPin className="h-4 w-4 text-[#39ff14]" />
                  <span>100 Feet Road, Indiranagar, Bengaluru</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Phone className="h-4 w-4 text-[#39ff14]" />
                  <span>+91 98450 11001</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Mail className="h-4 w-4 text-[#39ff14]" />
                  <span>hello@pulseforge.in</span>
                </div>
              </div>
              <div className="flex flex-col justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                  Follow PulseForge
                </span>
                <div className="flex gap-3 pt-2">
                  {[Globe, Video, MessageCircle].map((Icon, i) => (
                    <a
                      key={i}
                      href="#register"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300 hover:border-[#39ff14] hover:text-[#39ff14]"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Program Detail Modal */}
      {selectedProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="glass-panel max-w-md w-full rounded-3xl p-6 space-y-4 border border-[#39ff14]/40">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-white">{selectedProgram}</h3>
              <button
                onClick={() => setSelectedProgram(null)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {PROGRAMS.find((p) => p.title === selectedProgram)?.desc} Includes coach-led progression, form feedback,
              and full access to PulseForge performance tracking.
            </p>
            <div className="flex gap-3 pt-2">
              <Link
                href="/join"
                className="flex-1 rounded-xl bg-[#39ff14] py-3 text-center text-xs font-black uppercase text-black"
              >
                Join Program
              </Link>
              <button
                onClick={() => setSelectedProgram(null)}
                className="rounded-xl border border-white/15 px-4 py-3 text-xs text-zinc-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div className="max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <GalleryVisual
              tag={lightboxItem.tag}
              title={lightboxItem.title}
              gradient={lightboxItem.gradient}
            />
            <button
              onClick={() => setLightboxItem(null)}
              className="mt-4 w-full rounded-xl border border-white/15 bg-black/70 py-2.5 text-xs font-bold uppercase text-white"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
