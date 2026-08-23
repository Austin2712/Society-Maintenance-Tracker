"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  ClipboardList,
  Bell,
  Sliders,
  PlusCircle,
  ShieldAlert,
  FileText,
} from "lucide-react";

interface CommandMenuProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
}

export function CommandMenu({ isOpen, onClose, isAdmin }: CommandMenuProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    {
      label: "Dashboard Overview",
      category: "Navigation",
      icon: <LayoutDashboard className="w-4 h-4 text-brand-army dark:text-brand-soft" />,
      href: isAdmin ? "/admin" : "/resident",
    },
    {
      label: isAdmin ? "Complaints & Dispatch Hub" : "My Maintenance Requests",
      category: "Navigation",
      icon: <ClipboardList className="w-4 h-4 text-brand-dark dark:text-brand-soft" />,
      href: isAdmin ? "/admin/complaints" : "/resident/complaints",
    },
    {
      label: isAdmin ? "Notice Board Management" : "Community Announcements",
      category: "Navigation",
      icon: <Bell className="w-4 h-4 text-paper-beige300" />,
      href: isAdmin ? "/admin/notices" : "/resident/notices",
    },
    ...(isAdmin
      ? [
          {
            label: "SLA Policy & Overdue Settings",
            category: "Settings",
            icon: <Sliders className="w-4 h-4 text-paper-purple200" />,
            href: "/admin/settings",
          },
          {
            label: "Export Monthly AGM Report (CSV)",
            category: "Reports",
            icon: <FileText className="w-4 h-4 text-brand-army dark:text-brand-soft" />,
            href: "/api/analytics/export",
            isExternal: true,
          },
        ]
      : [
          {
            label: "Raise New Maintenance Request",
            category: "Actions",
            icon: <PlusCircle className="w-4 h-4 text-brand-army dark:text-brand-soft" />,
            href: "/resident/complaints/new",
          },
          {
            label: "Account & Security Settings",
            category: "Settings",
            icon: <Sliders className="w-4 h-4 text-paper-purple200" />,
            href: "/resident/settings",
          },
        ]),
    {
      label: "24x7 Emergency SOS Directory",
      category: "Emergency",
      icon: <ShieldAlert className="w-4 h-4 text-paper-red" />,
      action: "SOS",
    },
  ];

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (item: (typeof actions)[0]) => {
    onClose();
    if (item.href) {
      if (item.isExternal) {
        window.location.href = item.href;
      } else {
        router.push(item.href);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-start justify-center pt-24 p-4 animate-in fade-in">
      <div className="bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-xl w-full shadow-2xl overflow-hidden animate-in zoom-in-95">
        {/* Search Input Bar */}
        <div className="flex items-center px-5 py-4 border-b border-[#D5DFD7] dark:border-[#283C2F] bg-[#FAF9F6] dark:bg-[#121D16]">
          <Search className="w-4 h-4 text-paper-grey200 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, flat #, or search page..."
            className="w-full bg-transparent text-sm text-paper-black300 dark:text-white placeholder-paper-grey200 focus:outline-none font-bold"
          />
          <button
            onClick={onClose}
            className="px-2 py-0.5 rounded-full bg-canvas dark:bg-[#1A261F] text-[10px] font-mono text-paper-grey200 border border-[#D5DFD7] dark:border-[#283C2F] font-bold"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="p-3 max-h-80 overflow-y-auto space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-paper-grey200 font-mono">
              No matching commands or pages found.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(item)}
                className="w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs text-paper-black300 dark:text-white hover:bg-[#F9F8F5] dark:hover:bg-[#1E2E25] transition text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F]">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-bold text-paper-black300 dark:text-white group-hover:text-brand-army dark:group-hover:text-brand-soft transition-colors">
                      {item.label}
                    </div>
                    <div className="text-[10px] text-paper-grey200 font-mono">{item.category}</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-paper-grey200 group-hover:text-brand-army dark:group-hover:text-brand-soft font-bold">
                  Jump &rarr;
                </span>
              </button>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-2.5 bg-[#FAF9F6] dark:bg-[#121D16] border-t border-[#D5DFD7] dark:border-[#283C2F] flex items-center justify-between text-[10px] font-mono text-paper-grey200 font-bold">
          <span>Navigate with arrows or click</span>
          <span>CivicSync Platform</span>
        </div>
      </div>
    </div>
  );
}
