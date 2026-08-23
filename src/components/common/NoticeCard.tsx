"use client";

import React from "react";
import { NoticeItem } from "@/types";
import { formatDate } from "@/lib/utils";
import { Pin, Trash2 } from "lucide-react";

interface NoticeCardProps {
  notice: NoticeItem;
  isAdmin?: boolean;
  onTogglePin?: (id: string, isPinned: boolean) => void;
  onDelete?: (id: string) => void;
}

export function NoticeCard({
  notice,
  isAdmin = false,
  onTogglePin,
  onDelete,
}: NoticeCardProps) {
  return (
    <div
      className={`rounded-3xl border p-6 transition-all shadow-card ${
        notice.isPinned
          ? "bg-[#FDF7EE] dark:bg-[#251F14] border-paper-beige200 dark:border-[#594828] shadow-md"
          : "bg-surface border-[#D5DFD7] dark:border-[#283C2F] hover:border-brand-army/40"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {notice.isPinned && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-bold bg-surface dark:bg-[#1A261F] border border-paper-beige200 dark:border-[#594828] text-paper-beige300 shadow-sm">
              <Pin className="w-3 h-3 fill-paper-beige300" />
              PINNED
            </span>
          )}
          <span className="text-xs text-paper-grey200 font-mono">
            {formatDate(notice.createdAt)}
          </span>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            {onTogglePin && (
              <button
                onClick={() => onTogglePin(notice.id, !notice.isPinned)}
                className={`p-2 rounded-full border text-xs font-mono transition ${
                  notice.isPinned
                    ? "bg-surface dark:bg-[#1A261F] border-paper-beige200 dark:border-[#594828] text-paper-beige300"
                    : "bg-surface dark:bg-[#1A261F] border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
                }`}
                title={notice.isPinned ? "Unpin notice" : "Pin notice"}
              >
                <Pin className={`w-3.5 h-3.5 ${notice.isPinned ? "fill-paper-beige300" : ""}`} />
              </button>
            )}

            {onDelete && (
              <button
                onClick={() => onDelete(notice.id)}
                className="p-2 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface dark:bg-[#1A261F] text-paper-grey200 hover:text-paper-red hover:bg-paper-softRed dark:hover:bg-paper-red/20 transition"
                title="Delete notice"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <h3 className="text-base font-bold text-paper-black300 mb-2">{notice.title}</h3>
      <p className="text-xs text-paper-grey200 leading-relaxed whitespace-pre-wrap font-medium">
        {notice.content}
      </p>
    </div>
  );
}
