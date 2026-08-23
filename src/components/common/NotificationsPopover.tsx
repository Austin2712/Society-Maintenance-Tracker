"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { NoticeItem } from "@/types";
import { formatTimeAgo } from "@/lib/utils";
import { Bell, Pin, ArrowRight, Sparkles } from "lucide-react";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";

export function NotificationsPopover() {
  const [isOpen, setIsOpen] = useState(false);
  const [notices, setNotices] = useState<NoticeItem[]>([]);

  const fetchLatestNotices = () => {
    fetch("/api/notices")
      .then((res) => res.json())
      .then((data) => {
        if (data.notices) setNotices(data.notices.slice(0, 4));
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchLatestNotices();
  }, []);

  useRealtimeSync({
    onSync: fetchLatestNotices,
    filterTypes: ["notice:*"],
  });

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 transition shadow-sm"
        title="Community Notifications"
      >
        <Bell className="w-5 h-5 text-paper-grey200" />
        {notices.some((n) => n.isPinned) && (
          <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-paper-red animate-pulse" />
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-3 w-80 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#D5DFD7] dark:border-[#283C2F] px-1">
              <span className="text-xs font-bold text-paper-black300 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" /> Announcements
              </span>
              <span className="text-[10px] font-mono text-paper-grey200 font-bold">{notices.length} updates</span>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {notices.length === 0 ? (
                <p className="text-xs text-paper-grey200 p-4 text-center">No unread announcements.</p>
              ) : (
                notices.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-2xl border text-xs transition shadow-sm ${
                      n.isPinned
                        ? "bg-[#FDF7EE] dark:bg-[#251F14] border-paper-beige200 dark:border-[#594828] text-paper-black300 dark:text-white"
                        : "bg-[#FAF9F6] dark:bg-[#121D16] border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      {n.isPinned && (
                        <span className="text-[10px] font-mono text-paper-beige300 dark:text-[#E5D5B8] font-bold flex items-center gap-1">
                          <Pin className="w-3 h-3 fill-paper-beige300" /> PINNED
                        </span>
                      )}
                      <span className="text-[10px] text-paper-grey200 font-mono ml-auto">
                        {formatTimeAgo(n.createdAt)}
                      </span>
                    </div>
                    <p className="font-bold text-paper-black300 dark:text-white line-clamp-1">{n.title}</p>
                    <p className="text-[11px] text-paper-grey200 line-clamp-2 mt-0.5 font-medium">{n.content}</p>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-[#D5DFD7] dark:border-[#283C2F] px-1">
              <Link
                href="/resident/notices"
                onClick={() => setIsOpen(false)}
                className="w-full flex items-center justify-center gap-1 py-2 rounded-full text-xs font-mono font-bold text-brand-army dark:text-brand-soft hover:bg-[#E6EFEA] dark:hover:bg-[#1E2E25] transition text-center"
              >
                <span>View All Community Notices</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
