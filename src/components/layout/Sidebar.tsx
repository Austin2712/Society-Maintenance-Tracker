"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserSession } from "@/types";
import { ProfilePopover } from "@/components/common/ProfilePopover";
import {
  LayoutGrid,
  ClipboardList,
  BarChart3,
  Building2,
  Users,
  Calendar,
  Settings,
  HelpCircle,
  LogOut,
  Bell,
  Sliders,
  PlusCircle,
} from "lucide-react";
import { toast } from "sonner";

interface SidebarProps {
  user: UserSession | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      window.location.href = "/login";
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  const navItems = isAdmin
    ? [
        { label: "Dashboard", href: "/admin", icon: <LayoutGrid className="w-5 h-5" /> },
        { label: "Complaints Hub", href: "/admin/complaints", icon: <ClipboardList className="w-5 h-5" /> },
        { label: "Notices", href: "/admin/notices", icon: <Bell className="w-5 h-5" /> },
        { label: "SLA Settings", href: "/admin/settings", icon: <Sliders className="w-5 h-5" /> },
      ]
    : [
        { label: "Dashboard", href: "/resident", icon: <LayoutGrid className="w-5 h-5" /> },
        { label: "My Complaints", href: "/resident/complaints", icon: <ClipboardList className="w-5 h-5" /> },
        { label: "Notices", href: "/resident/notices", icon: <Bell className="w-5 h-5" /> },
        { label: "New Request", href: "/resident/complaints/new", icon: <PlusCircle className="w-5 h-5" /> },
      ];

  return (
    <>
      <aside className="w-16 md:w-20 flex flex-col items-center justify-between py-6 px-2 bg-surface rounded-4xl shadow-island border border-[#D5DFD7] my-6 ml-6 shrink-0 h-[calc(100vh-48px)] sticky top-6">
        {/* Top Section Nav Icons */}
        <div className="flex flex-col items-center gap-3 w-full">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  (item.href !== "/admin" && item.href !== "/resident" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                  isActive
                    ? "bg-brand-army text-white shadow-md shadow-brand-army/30 scale-105"
                    : "text-paper-grey200 hover:text-brand-army hover:bg-brand-light/70"
                }`}
              >
                {item.icon}
              </Link>
            );
          })}
        </div>

        {/* Middle Aux Icons */}
        <div className="flex flex-col items-center gap-3 w-full">
          <Link
            href={isAdmin ? "/admin/settings" : "/resident/settings"}
            title="Settings"
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-paper-grey200 hover:text-brand-army hover:bg-brand-light/70 dark:hover:bg-[#1E2E25] transition"
          >
            <Settings className="w-5 h-5" />
          </Link>
          <button
            onClick={() => toast.info("CivicSync Support Line: +1 (555) 019-2834")}
            title="Help & Support"
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-paper-grey200 hover:text-brand-army hover:bg-brand-light/70 transition"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom User Avatar & Logout */}
        <div className="flex flex-col items-center gap-3 w-full pt-2 border-t border-[#D5DFD7]">
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-paper-grey200 hover:text-paper-red hover:bg-paper-softRed transition"
          >
            <LogOut className="w-5 h-5" />
          </button>

          {/* User Avatar with Profile Popover Trigger */}
          {user && (
            <div
              onClick={() => setProfileOpen(true)}
              title={`Click to view profile (${user.name})`}
              className="w-11 h-11 rounded-full bg-brand-army flex items-center justify-center text-white font-bold text-xs shadow-sm ring-2 ring-brand-army/40 hover:ring-brand-army dark:ring-brand-soft/40 cursor-pointer overflow-hidden transition-all hover:scale-105"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : user.role === "ADMIN" ? (
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                  alt="Admin Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                  alt="Resident Avatar"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          )}
        </div>
      </aside>

      {profileOpen && (
        <ProfilePopover user={user} onClose={() => setProfileOpen(false)} />
      )}
    </>
  );
}
