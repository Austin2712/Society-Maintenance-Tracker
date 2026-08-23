"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserSession } from "@/types";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CommandMenu } from "@/components/common/CommandMenu";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Logo } from "@/components/common/Logo";
import { Shield, UserCheck } from "lucide-react";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";

interface AppShellProps {
  user: UserSession | null;
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);

  // Global realtime event subscriber
  useRealtimeSync({ enabled: !!user });

  const isAdmin = user?.role === "ADMIN";
  const isPublicPage = pathname === "/" || pathname === "/login" || pathname === "/register";

  if (isPublicPage || !user) {
    return (
      <div className="min-h-screen bg-canvas text-paper-black300 flex flex-col font-sans transition-colors duration-300">
        {/* Minimal Public Navigation Header with CivicSync Logo */}
        <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Logo size="sm" showText />
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            {user ? (
              <Link
                href={isAdmin ? "/admin" : "/resident"}
                className="px-4 py-2 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
              >
                {isAdmin ? <Shield className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                <span>Go to {isAdmin ? "Admin Console" : "Resident Portal"}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 dark:text-white font-bold text-xs transition shadow-sm"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs transition shadow-sm"
                >
                  Register Flat
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pb-12">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-paper-black300 flex font-sans overflow-x-hidden transition-colors duration-300">
      {/* Desktop Floating Capsule Sidebar */}
      <div className="hidden md:flex shrink-0">
        <Sidebar user={user} />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/50 backdrop-blur-sm flex">
          <div className="p-4">
            <Sidebar user={user} />
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 pr-4 sm:pr-6 pb-8">
        <Header
          user={user}
          onOpenCommand={() => setCommandMenuOpen(true)}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        <main className="flex-1 px-4 sm:px-6 space-y-6">
          {children}
        </main>
      </div>

      {/* Raycast Command Menu */}
      <CommandMenu
        isOpen={commandMenuOpen}
        onClose={() => setCommandMenuOpen(false)}
        isAdmin={isAdmin}
      />
    </div>
  );
}
