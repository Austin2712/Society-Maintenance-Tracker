"use client";

import React, { useEffect, useState } from "react";
import { NoticeItem } from "@/types";
import { NoticeCard } from "@/components/common/NoticeCard";
import { CivicSyncLoader } from "@/components/common/CivicSyncLoader";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { RefreshCw, Pin } from "lucide-react";
import { toast } from "sonner";

export default function ResidentNoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotices = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/notices");
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (e) {
      toast.error("Failed to load notices");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  useRealtimeSync({
    onSync: fetchNotices,
    filterTypes: ["notice:*"],
  });

  const pinned = notices.filter((n) => n.isPinned);
  const regular = notices.filter((n) => !n.isPinned);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-paper-black300 tracking-tight">Community Notice Board</h1>
          <p className="text-xs text-paper-grey200 font-medium">
            Official announcements, maintenance schedules, and AGM meeting notices.
          </p>
        </div>

        <button
          onClick={fetchNotices}
          className="p-2.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 transition shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="p-16 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface flex items-center justify-center">
          <CivicSyncLoader size="md" text="Loading community notices..." />
        </div>
      ) : (
        <>
          {/* Pinned Section */}
          {pinned.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-paper-beige300 uppercase">
                <Pin className="w-3.5 h-3.5 fill-paper-beige300" />
                <span>Important Pinned Announcements ({pinned.length})</span>
              </div>

              <div className="space-y-3">
                {pinned.map((n) => (
                  <NoticeCard key={n.id} notice={n} />
                ))}
              </div>
            </div>
          )}

          {/* General Feed */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-bold text-paper-grey200 uppercase">
              Society Announcements ({regular.length})
            </h3>

            {regular.length === 0 && pinned.length === 0 ? (
              <div className="p-12 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface text-center text-xs text-paper-grey200 shadow-card">
                No active announcements posted by management.
              </div>
            ) : (
              <div className="space-y-3">
                {regular.map((n) => (
                  <NoticeCard key={n.id} notice={n} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
