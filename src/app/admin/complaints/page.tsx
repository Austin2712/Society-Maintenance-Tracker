"use client";

import React, { useEffect, useState } from "react";
import { ComplaintWithRelations } from "@/types";
import { ComplaintsTable } from "@/components/admin/ComplaintsTable";
import { KanbanBoard } from "@/components/admin/KanbanBoard";
import { ComplaintDrawer } from "@/components/admin/ComplaintDrawer";
import { WorkOrderPdfModal } from "@/components/admin/WorkOrderPdfModal";
import { CivicSyncLoader } from "@/components/common/CivicSyncLoader";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import {
  Table as TableIcon,
  Columns3,
  RefreshCw,
  Download,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<ComplaintWithRelations[]>([]);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintWithRelations | null>(null);
  const [pdfComplaint, setPdfComplaint] = useState<ComplaintWithRelations | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/complaints");
      if (res.ok) {
        const data = await res.json();
        setComplaints(data.complaints || []);
      }
    } catch (e) {
      toast.error("Failed to load complaints");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Real-time synchronization
  useRealtimeSync({
    onSync: fetchComplaints,
    filterTypes: ["complaint:*"],
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-paper-black300 tracking-tight">Complaints & Dispatch Hub</h1>
          <p className="text-xs text-paper-grey200 font-medium">
            Manage society maintenance tickets, audit trail logs, and vendor work orders.
          </p>
        </div>

        {/* View Switcher and Refresh */}
        <div className="flex items-center gap-2">
          <a
            href="/api/analytics/export"
            className="px-4 py-2 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 text-xs font-mono font-bold flex items-center gap-1.5 transition shadow-sm"
            title="Download Monthly AGM Maintenance Report (CSV)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>

          <button
            onClick={fetchComplaints}
            className="p-2.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 transition shadow-sm"
            title="Refresh feed"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          {/* Toggle Button Group */}
          <div className="flex items-center bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-full p-1 shadow-sm">
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                viewMode === "table"
                  ? "bg-brand-army text-white shadow-sm"
                  : "text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                viewMode === "kanban"
                  ? "bg-brand-army text-white shadow-sm"
                  : "text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main View Mode Render */}
      {isLoading ? (
        <div className="p-16 bg-surface rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] flex items-center justify-center">
          <CivicSyncLoader size="lg" text="Loading complaints & dispatch hub..." />
        </div>
      ) : viewMode === "table" ? (
        <ComplaintsTable
          complaints={complaints}
          onSelectComplaint={(c) => setSelectedComplaint(c)}
          onRefresh={fetchComplaints}
        />
      ) : (
        <KanbanBoard
          complaints={complaints}
          onSelectComplaint={(c) => setSelectedComplaint(c)}
          onRefresh={fetchComplaints}
        />
      )}

      {/* Slide-over Detail Drawer */}
      <ComplaintDrawer
        complaint={selectedComplaint}
        isOpen={selectedComplaint !== null}
        onClose={() => setSelectedComplaint(null)}
        onUpdated={() => {
          fetchComplaints();
        }}
        onOpenWorkOrder={(c) => setPdfComplaint(c)}
      />

      {/* Printable Work Order PDF Modal */}
      {pdfComplaint && (
        <WorkOrderPdfModal
          complaint={pdfComplaint}
          onClose={() => setPdfComplaint(null)}
        />
      )}
    </div>
  );
}
