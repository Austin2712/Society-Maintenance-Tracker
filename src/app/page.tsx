"use client";

import React from "react";
import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import {
  Shield,
  UserCheck,
  CheckCircle2,
  Clock,
  Flame,
  Bell,
  ArrowRight,
  Wrench,
  KeyRound,
  Lock,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-12 py-4 max-w-6xl mx-auto animate-in fade-in">
      {/* Hero Header with CivicSync Logo */}
      <div className="rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface p-8 sm:p-12 lg:p-16 text-center shadow-card relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* CivicSync Brand Logo & Pill */}
          <div className="flex justify-center mb-2">
            <Logo size="lg" />
          </div>

          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#E6EFEA] dark:bg-[#1E2E25] border border-brand-soft/60 dark:border-[#2E4A3B] text-brand-army dark:text-brand-soft text-xs font-bold shadow-sm">
            <span>CivicSync &bull; Smart Residential Community & Maintenance Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-paper-black300 dark:text-white tracking-tight leading-tight">
            Next-Gen Society Operations & Resident Maintenance Tracking
          </h1>

          <p className="text-sm sm:text-base text-paper-grey200 max-w-2xl mx-auto font-medium">
            Seamless complaint lifecycle management, approved vendor dispatching with 4-digit resident OTP verification, automated SLA overdue triggers, and community broadcasts.
          </p>

          {/* Secure Login Portal Options */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login?portal=resident"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-md shadow-brand-army/20"
            >
              <UserCheck className="w-4 h-4 text-white" />
              <span>Sign In to Resident Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/login?portal=admin"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-surface hover:bg-canvas text-paper-black300 dark:text-white font-bold text-xs border border-[#D5DFD7] dark:border-[#283C2F] flex items-center justify-center gap-2 transition shadow-sm"
            >
              <Shield className="w-4 h-4 text-paper-beige300" />
              <span>Committee Admin Console</span>
              <KeyRound className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Pillar Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface rounded-3xl p-7 border border-[#D5DFD7] dark:border-[#283C2F] shadow-card space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E6EFEA] dark:bg-[#1E2E25] flex items-center justify-center text-brand-army dark:text-brand-soft">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-paper-black300 dark:text-white">4-Digit Resident OTP</h3>
          <p className="text-xs text-paper-grey200 font-medium leading-relaxed">
            Eliminates fake resolution marks. Certified technicians must obtain and verify the physical resident completion OTP to close tickets.
          </p>
        </div>

        <div className="bg-surface rounded-3xl p-7 border border-[#D5DFD7] dark:border-[#283C2F] shadow-card space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF7EE] dark:bg-[#251F14] flex items-center justify-center text-paper-beige300">
            <Flame className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-paper-black300 dark:text-white">Overdue Escalation SLA</h3>
          <p className="text-xs text-paper-grey200 font-medium leading-relaxed">
            Auto-detects stalled complaints exceeding society resolution thresholds (default 72 hours), highlighting priority triage actions for committee admins.
          </p>
        </div>

        <div className="bg-surface rounded-3xl p-7 border border-[#D5DFD7] dark:border-[#283C2F] shadow-card space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F6F7] dark:bg-[#18282A] flex items-center justify-center text-brand-dark dark:text-brand-soft">
            <Bell className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-paper-black300 dark:text-white">Real-Time Community Broadcasts</h3>
          <p className="text-xs text-paper-grey200 font-medium leading-relaxed">
            Publish maintenance notices, water outage alerts, and AGM meeting schedules instantly with priority pinned highlights and live email broadcasts.
          </p>
        </div>
      </div>
    </div>
  );
}
