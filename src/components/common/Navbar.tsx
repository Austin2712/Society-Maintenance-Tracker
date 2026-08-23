"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserSession } from "@/types";
import { EmergencySosModal } from "@/components/common/EmergencySosModal";
import {
  Building2,
  LayoutDashboard,
  ClipboardList,
  Bell,
  Sliders,
  LogOut,
  PlusCircle,
  Shield,
  UserCheck,
  ChevronDown,
  Sparkles,
  ShieldAlert,
  PhoneCall,
} from "lucide-react";
import { toast } from "sonner";

interface NavbarProps {
  user: UserSession | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [showSosModal, setShowSosModal] = useState(false);

  const isAdmin = user?.role === "ADMIN";
  const isResident = user?.role === "RESIDENT";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  const handleQuickSwitch = async (targetRole: "ADMIN" | "RESIDENT") => {
    setIsSwitching(true);
    try {
      const email = targetRole === "ADMIN" ? "admin@society.com" : "resident@society.com";
      const password = targetRole === "ADMIN" ? "admin123" : "resident123";

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        toast.success(`Switched context to ${targetRole === "ADMIN" ? "Admin (Marcus Vance)" : "Resident (Alexander Wright)"}`);
        router.push(targetRole === "ADMIN" ? "/admin" : "/resident");
        router.refresh();
      } else {
        toast.error("Quick switch failed. Please login manually.");
      }
    } catch (e) {
      toast.error("Switch error");
    } finally {
      setIsSwitching(false);
      setDropdownOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-8">
            <Link href={isAdmin ? "/admin" : isResident ? "/resident" : "/"} className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-black font-bold shadow-md shadow-emerald-950/50 group-hover:scale-105 transition-transform">
                <Building2 className="w-4 h-4 text-zinc-950 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-semibold tracking-tight text-zinc-100 group-hover:text-white transition-colors">
                  SocietyHub
                </span>
                <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-mono tracking-widest text-emerald-400/90 px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/50">
                  Live
                </span>
              </div>
            </Link>

            {/* Navigation Links */}
            {user && (
              <nav className="hidden md:flex items-center gap-1">
                {isAdmin ? (
                  <>
                    <NavLink href="/admin" active={pathname === "/admin"}>
                      <LayoutDashboard className="w-4 h-4" />
                      Overview
                    </NavLink>
                    <NavLink href="/admin/complaints" active={pathname.startsWith("/admin/complaints")}>
                      <ClipboardList className="w-4 h-4" />
                      Complaints Hub
                    </NavLink>
                    <NavLink href="/admin/notices" active={pathname.startsWith("/admin/notices")}>
                      <Bell className="w-4 h-4" />
                      Notice Board
                    </NavLink>
                    <NavLink href="/admin/settings" active={pathname.startsWith("/admin/settings")}>
                      <Sliders className="w-4 h-4" />
                      SLA Settings
                    </NavLink>
                  </>
                ) : (
                  <>
                    <NavLink href="/resident" active={pathname === "/resident"}>
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </NavLink>
                    <NavLink href="/resident/complaints" active={pathname.startsWith("/resident/complaints") && pathname !== "/resident/complaints/new"}>
                      <ClipboardList className="w-4 h-4" />
                      My Complaints
                    </NavLink>
                    <NavLink href="/resident/notices" active={pathname.startsWith("/resident/notices")}>
                      <Bell className="w-4 h-4" />
                      Announcements
                    </NavLink>
                  </>
                )}
              </nav>
            )}
          </div>

          {/* Right CTA / Emergency SOS / Role Switcher / User Menu */}
          <div className="flex items-center gap-2.5">
            {/* 24x7 Emergency SOS Trigger Button */}
            <button
              onClick={() => setShowSosModal(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-800/70 bg-rose-950/40 hover:bg-rose-950/80 text-rose-300 font-mono text-xs transition animate-pulse"
              title="24x7 Emergency Helpdesk & SOS Directory"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">24x7 SOS</span>
            </button>

            {user ? (
              <>
                {isResident && (
                  <Link
                    href="/resident/complaints/new"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-xs tracking-wide transition shadow-sm shadow-emerald-950"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    New Complaint
                  </Link>
                )}

                {/* Demo Persona Switcher (Quick Toggle) */}
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 text-xs font-medium transition"
                    title="Switch Demo Role"
                  >
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="hidden sm:inline text-zinc-400">Role:</span>
                    <span className="font-mono text-zinc-200">
                      {user.role === "ADMIN" ? "Admin" : `Flat ${user.flatNumber || "Resident"}`}
                    </span>
                    <ChevronDown className="w-3 h-3 text-zinc-500" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-3 py-2 border-b border-zinc-800/80 mb-1">
                        <p className="text-xs font-semibold text-zinc-200">{user.name}</p>
                        <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                      </div>

                      <div className="py-1">
                        <p className="text-[10px] font-mono uppercase text-zinc-500 px-3 py-1">Quick Demo Switch</p>
                        <button
                          onClick={() => handleQuickSwitch("ADMIN")}
                          disabled={isSwitching}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs hover:bg-zinc-800 text-zinc-300 transition text-left"
                        >
                          <span className="flex items-center gap-2">
                            <Shield className="w-3.5 h-3.5 text-amber-400" />
                            Admin Console
                          </span>
                          {user.role === "ADMIN" && <span className="text-[10px] text-emerald-400 font-mono">ACTIVE</span>}
                        </button>

                        <button
                          onClick={() => handleQuickSwitch("RESIDENT")}
                          disabled={isSwitching}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs hover:bg-zinc-800 text-zinc-300 transition text-left"
                        >
                          <span className="flex items-center gap-2">
                            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                            Resident Portal (A-402)
                          </span>
                          {user.role === "RESIDENT" && <span className="text-[10px] text-emerald-400 font-mono">ACTIVE</span>}
                        </button>
                      </div>

                      <div className="border-t border-zinc-800/80 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-400 hover:bg-rose-950/30 transition text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-xs transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Emergency Directory & SOS Dialog */}
      {showSosModal && <EmergencySosModal onClose={() => setShowSosModal(false)} />}
    </>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
        active
          ? "bg-zinc-800 text-white shadow-sm border border-zinc-700/60"
          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
      }`}
    >
      {children}
    </Link>
  );
}
