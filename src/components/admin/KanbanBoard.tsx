"use client";

import React, { useState } from "react";
import { ComplaintWithRelations, ComplaintStatus } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatTimeAgo } from "@/lib/utils";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

interface KanbanBoardProps {
  complaints: ComplaintWithRelations[];
  onSelectComplaint: (complaint: ComplaintWithRelations) => void;
  onRefresh: () => void;
}

export function KanbanBoard({ complaints, onSelectComplaint, onRefresh }: KanbanBoardProps) {
  const [movingId, setMovingId] = useState<string | null>(null);

  const columns: { status: ComplaintStatus; title: string; color: string; count: number }[] = [
    {
      status: "OPEN",
      title: "Open / Triage",
      color: "bg-[#F0F6F7] dark:bg-[#18282A] text-brand-dark dark:text-brand-soft border-paper-tosca dark:border-[#2F4E52]",
      count: complaints.filter((c) => c.status === "OPEN").length,
    },
    {
      status: "IN_PROGRESS",
      title: "In Progress / Assigned",
      color: "bg-[#FDF7EE] dark:bg-[#251F14] text-paper-beige300 dark:text-[#E5D5B8] border-paper-beige200 dark:border-[#594828]",
      count: complaints.filter((c) => c.status === "IN_PROGRESS").length,
    },
    {
      status: "RESOLVED",
      title: "Resolved / Closed",
      color: "bg-paper-softGreen dark:bg-[#1A2E22] text-brand-army dark:text-brand-soft border-brand-soft dark:border-[#2D4536]",
      count: complaints.filter((c) => c.status === "RESOLVED").length,
    },
  ];

  const handleStatusShift = async (
    complaint: ComplaintWithRelations,
    targetStatus: ComplaintStatus,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setMovingId(complaint.id);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          note: `Moved on Kanban board to ${targetStatus}`,
        }),
      });

      if (res.ok) {
        toast.success(`Moved #${complaint.id.slice(0, 8)} to ${targetStatus}`);
        onRefresh();
      } else {
        toast.error("Failed to move status");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setMovingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      {columns.map((col) => {
        const columnComplaints = complaints.filter((c) => c.status === col.status);

        return (
          <div
            key={col.status}
            className="rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card flex flex-col min-h-[500px] overflow-hidden"
          >
            {/* Column Header */}
            <div className={`p-4 border-b flex items-center justify-between ${col.color}`}>
              <span className="font-bold text-xs">{col.title}</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-surface border border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white shadow-sm">
                {col.count}
              </span>
            </div>

            {/* Column Cards Container */}
            <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[calc(100vh-280px)] bg-[#FAF9F6]/50 dark:bg-[#121D16]">
              {columnComplaints.length === 0 ? (
                <div className="p-8 text-center text-paper-grey200 text-xs font-mono border border-dashed border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl my-4">
                  No issues in this stage
                </div>
              ) : (
                columnComplaints.map((c) => {
                  return (
                    <div
                      key={c.id}
                      onClick={() => onSelectComplaint(c)}
                      className={`group relative rounded-2xl border p-4 cursor-pointer transition-all hover:scale-[1.01] shadow-sm bg-surface ${
                        c.isOverdue
                          ? "border-paper-red/40 dark:border-paper-red/50 bg-paper-softRed/20 dark:bg-paper-red/10"
                          : "border-[#D5DFD7] dark:border-[#283C2F] hover:border-brand-army/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[10px] text-paper-grey200">#{c.id.slice(0, 8)}</span>
                        <div className="flex items-center gap-1.5">
                          {c.isOverdue && <StatusBadge isOverdue size="sm" />}
                          <StatusBadge priority={c.priority} size="sm" />
                        </div>
                      </div>

                      <h4 className="font-bold text-xs text-paper-black300 dark:text-white group-hover:text-brand-army dark:group-hover:text-brand-soft transition-colors line-clamp-2 mb-1.5">
                        {c.title}
                      </h4>

                      <div className="flex items-center justify-between text-[11px] text-paper-grey200 mb-3">
                        <span className="px-2 py-0.5 rounded-full bg-canvas dark:bg-[#223328] text-paper-black300 dark:text-white border border-[#D5DFD7] dark:border-[#283C2F] font-mono text-[10px] font-medium">
                          {c.category}
                        </span>
                        <span className="font-mono text-paper-grey200 font-semibold">
                          {c.resident.flatNumber || c.resident.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-paper-grey200 pt-2 border-t border-[#D5DFD7] dark:border-[#283C2F]">
                        <div className="flex items-center gap-1">
                          {c.photoUrl ? (
                            <span className="flex items-center gap-1 text-brand-army dark:text-brand-soft font-bold">
                              <ImageIcon className="w-3 h-3" /> Photo
                            </span>
                          ) : (
                            <span>{formatTimeAgo(c.createdAt)}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {col.status === "IN_PROGRESS" && (
                            <button
                              onClick={(e) => handleStatusShift(c, "OPEN", e)}
                              disabled={movingId === c.id}
                              title="Move back to Open"
                              className="p-1 rounded-full bg-canvas dark:bg-[#223328] hover:bg-[#DCDAD2] dark:hover:bg-[#2A3E31] text-paper-black300 dark:text-white transition"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                          )}

                          {col.status === "OPEN" && (
                            <button
                              onClick={(e) => handleStatusShift(c, "IN_PROGRESS", e)}
                              disabled={movingId === c.id}
                              title="Advance to In Progress"
                              className="px-2.5 py-1 rounded-full bg-[#FDF7EE] dark:bg-[#251F14] border border-paper-beige200 dark:border-[#594828] text-paper-beige300 dark:text-[#E5D5B8] hover:bg-[#F9EDE0] transition text-[10px] flex items-center gap-1 font-bold"
                            >
                              <span>Assign</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}

                          {col.status === "IN_PROGRESS" && (
                            <button
                              onClick={(e) => handleStatusShift(c, "RESOLVED", e)}
                              disabled={movingId === c.id}
                              title="Mark as Resolved"
                              className="px-2.5 py-1 rounded-full bg-brand-army hover:bg-brand-armyDark text-white transition text-[10px] flex items-center gap-1 font-bold shadow-sm"
                            >
                              <span>Resolve</span>
                              <CheckCircle2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
