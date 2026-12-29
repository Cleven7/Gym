"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dumbbell, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";

interface NavUser {
  userId: string;
  fullName: string;
  role: string;
}

const NAV_LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#programs", label: "Programs" },
  { href: "/#memberships", label: "Memberships" },
  { href: "/#trainers", label: "Trainers" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/#register", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const isStaff = user && ["OWNER", "MANAGER", "FRONT_DESK", "TRAINER"].includes(user.role);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050505]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-black tracking-tight text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#39ff14] text-black shadow-[0_0_20px_rgba(57,255,20,0.4)]">
            <Dumbbell className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-wider">
            PULSE<span className="text-[#39ff14]">FORGE</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-widest text-zinc-400 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[#39ff14] transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href={isStaff ? "/admin" : "/portal"}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#39ff14]/40 bg-[#39ff14]/15 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#39ff14] hover:bg-[#39ff14]/25"
              >
                {isStaff ? <ShieldCheck className="h-4 w-4" /> : <User className="h-4 w-4" />}
                {isStaff ? "Admin Dashboard" : "Member Portal"}
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:bg-white/5"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-200 hover:border-white/30"
              >
                Sign In
              </Link>
              <Link
                href="/join"
                className="rounded-xl bg-[#39ff14] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_20px_rgba(57,255,20,0.35)] hover:bg-[#4dff2b]"
              >
                Join Now
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-xl border border-white/10 p-2 text-zinc-200 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0b0d10] px-4 py-5 space-y-4 lg:hidden">
          <div className="grid grid-cols-2 gap-3 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-white/5 bg-white/5 px-3 py-2.5 hover:text-[#39ff14]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            {user ? (
              <>
                <Link
                  href={isStaff ? "/admin" : "/portal"}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-[#39ff14] py-2.5 text-center text-xs font-bold uppercase text-black"
                >
                  {isStaff ? "Admin Dashboard" : "Member Portal"}
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-xs text-zinc-200"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-white/15 py-2.5 text-center text-xs font-semibold text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/join"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-[#39ff14] py-2.5 text-center text-xs font-bold text-black"
                >
                  Join Now
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
