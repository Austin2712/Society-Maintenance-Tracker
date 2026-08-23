"use client";

import React, { useEffect, useState } from "react";
import { NoticeItem } from "@/types";
import { NoticeCard } from "@/components/common/NoticeCard";
import { NoticeComposerModal } from "@/components/admin/NoticeComposerModal";
import { CivicSyncLoader } from "@/components/common/CivicSyncLoader";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { Plus, Pin, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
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

  const handleTogglePin = async (id: string, isPinned: boolean) => {
    try {
      const res = await fetch(`/api/notices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned }),
      });

      if (res.ok) {
        toast.success(isPinned ? "Notice pinned to top" : "Notice unpinned");
        fetchNotices();
      } else {
        toast.error("Failed to update pin status");
      }
    } catch (e) {
      toast.error("Network error");
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!confirm("Are you sure you want to delete this notice?")) return;
    try {
      const res = await fetch(`/api/notices/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Notice deleted");
        fetchNotices();
      } else {
        toast.error("Failed to delete notice");
      }
    } catch (e) {
      toast.error("Network error");
    }
  };

  const pinned = notices.filter((n) => n.isPinned);
  const regular = notices.filter((n) => !n.isPinned);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-paper-black300 tracking-tight">Notice Board Management</h1>
          <p className="text-xs text-paper-grey200 font-medium">
            Publish society-wide notices, pin critical updates, and trigger instant resident broadcast emails.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchNotices}
            className="p-2.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 transition shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setIsComposerOpen(true)}
            className="px-5 py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Notice</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-16 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface flex items-center justify-center">
          <CivicSyncLoader size="md" text="Loading notice board..." />
        </div>
      ) : (
        <>
          {/* Pinned Priority Section */}
          {pinned.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-paper-beige300 uppercase">
                <Pin className="w-3.5 h-3.5 fill-paper-beige300" />
                <span>Pinned Priority Announcements ({pinned.length})</span>
              </div>

              <div className="space-y-3">
                {pinned.map((n) => (
                  <NoticeCard
                    key={n.id}
                    notice={n}
                    isAdmin={true}
                    onTogglePin={handleTogglePin}
                    onDelete={handleDeleteNotice}
                  />
                ))}
              </div>
            </div>
          )}

          {/* General Feed */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-bold text-paper-grey200 uppercase">
              General Society Announcements ({regular.length})
            </h3>

            {regular.length === 0 && pinned.length === 0 ? (
              <div className="p-12 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface text-center text-xs text-paper-grey200 shadow-card">
                No active announcements posted yet. Click 'Publish Notice' to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {regular.map((n) => (
                  <NoticeCard
                    key={n.id}
                    notice={n}
                    isAdmin={true}
                    onTogglePin={handleTogglePin}
                    onDelete={handleDeleteNotice}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {isComposerOpen && (
        <NoticeComposerModal
          onClose={() => setIsComposerOpen(false)}
          onCreated={fetchNotices}
        />
      )}
    </div>
  );
}
