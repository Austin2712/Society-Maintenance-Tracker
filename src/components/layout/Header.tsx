"use client";

import React, { useState } from "react";
import { UserSession } from "@/types";
import { NotificationsPopover } from "@/components/common/NotificationsPopover";
import { EmergencySosModal } from "@/components/common/EmergencySosModal";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ProfilePopover } from "@/components/common/ProfilePopover";
import { Logo } from "@/components/common/Logo";
import {
  Search,
  MessageSquare,
  Shield,
  UserCheck,
  ShieldAlert,
  Menu,
} from "lucide-react";
import { toast } from "sonner";

interface HeaderProps {
  user: UserSession | null;
  onOpenCommand: () => void;
  onToggleMobileMenu: () => void;
}

export function Header({ user, onOpenCommand, onToggleMobileMenu }: HeaderProps) {
  const [showSosModal, setShowSosModal] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

  const isAdmin = user?.role === "ADMIN";
  const firstName = user?.name ? user.name.split(" ")[0] : "Resident";
  const identifierBadge = isAdmin
    ? (user?.adminId || "ADM-101")
    : (user?.flatNumber || "A-402");

  return (
    <>
      <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 px-4 sm:px-6">
        {/* Left: CivicSync Logo & Interactive Greeting */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-2xl bg-surface border border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white shadow-sm"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* CivicSync Brand Logo */}
          <Logo size="md" />

          {/* Clickable Profile Title */}
          <div
            onClick={() => setShowProfilePopover(true)}
            className="cursor-pointer group select-none"
            title="Click to manage profile and settings"
          >
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-sans group-hover:text-brand-army dark:group-hover:text-brand-soft transition-colors">
                Hello, {firstName}!
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E6EFEA] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                Edit Profile &rarr;
              </span>
            </div>
            <p className="text-xs text-paper-grey200 font-medium mt-0.5">
              {isAdmin ? "Society Committee Administration Console" : "Resident Community & Facility Maintenance Hub"}
            </p>
          </div>
        </div>

        {/* Right: Search Pill & Action Cluster */}
        <div className="flex items-center gap-3">
          {/* Rounded Pill Search Bar */}
          <div
            onClick={onOpenCommand}
            className="flex items-center justify-between pl-5 pr-1.5 py-1.5 bg-surface rounded-full shadow-sm border border-[#D5DFD7] dark:border-[#283C2F] cursor-pointer hover:border-brand-army/60 transition w-full md:w-64"
          >
            <span className="text-xs text-paper-grey200 font-medium">Search Anything...</span>
            <div className="w-9 h-9 rounded-full bg-brand-army flex items-center justify-center text-white shadow-sm hover:bg-brand-armyDark transition">
              <Search className="w-4 h-4" />
            </div>
          </div>

          {/* Chat Support Button */}
          <button
            onClick={() => toast.info("CivicSync Helpdesk: 24x7 Facility Concierge Active")}
            className="relative p-3 rounded-full bg-surface border border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 hover:text-brand-army dark:hover:text-brand-soft transition shadow-sm"
            title="Messages & Chat"
          >
            <MessageSquare className="w-5 h-5 text-paper-grey200" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-paper-red" />
          </button>

          {/* Notification Bell */}
          <NotificationsPopover />

          {/* Dark / Light Theme Mode Toggle Button */}
          <ThemeToggle />

          {/* Verified Session Role Badge */}
          {user && (
            <div
              onClick={() => setShowProfilePopover(true)}
              className={`hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold shadow-sm border cursor-pointer transition ${
                isAdmin
                  ? "bg-[#FDF7EE] dark:bg-[#251F14] text-paper-beige300 dark:text-[#E5D5B8] border-paper-beige200 dark:border-[#594828]"
                  : "bg-[#E6EFEA] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft border-brand-soft/60 dark:border-[#2E4A3B]"
              }`}
              title="Click to view verified profile"
            >
              {isAdmin ? <Shield className="w-3.5 h-3.5 text-paper-beige300" /> : <UserCheck className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" />}
              <span className="font-mono">{isAdmin ? `Admin: ${identifierBadge}` : `Unit: ${identifierBadge}`}</span>
            </div>
          )}

          {/* 24x7 Emergency SOS Button */}
          <button
            onClick={() => setShowSosModal(true)}
            className="p-3 rounded-full bg-surface border border-[#D5DFD7] dark:border-[#283C2F] text-paper-red hover:bg-paper-softRed dark:hover:bg-[#281615] transition shadow-sm"
            title="24x7 Emergency SOS Directory"
          >
            <ShieldAlert className="w-5 h-5" />
          </button>
        </div>
      </header>

      {showSosModal && <EmergencySosModal onClose={() => setShowSosModal(false)} />}
      {showProfilePopover && <ProfilePopover user={user} onClose={() => setShowProfilePopover(false)} />}
    </>
  );
}
