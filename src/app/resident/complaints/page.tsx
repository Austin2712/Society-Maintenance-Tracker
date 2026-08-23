"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ComplaintWithRelations } from "@/types";
import { ComplaintCard } from "@/components/resident/ComplaintCard";
import { NewComplaintModal } from "@/components/resident/NewComplaintModal";
import { CivicSyncLoader } from "@/components/common/CivicSyncLoader";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { PlusCircle, RefreshCw, Filter, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ResidentComplaintsPage() {
  const [complaints, setComplaints] = useState<ComplaintWithRelations[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  useRealtimeSync({
    onSync: fetchComplaints,
    filterTypes: ["complaint:*"],
  });

  const filtered = complaints.filter((c) => {
    if (statusFilter === "ALL") return true;
    return c.status === statusFilter;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-paper-black300 tracking-tight">My Maintenance Requests</h1>
          <p className="text-xs text-paper-grey200 font-medium">
            Track status lifecycle, view technician visits, rate resolution, and reopen within 48h.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchComplaints}
            className="p-2.5 rounded-full border border-[#E0DED7] bg-surface hover:bg-[#F9F8F5] text-paper-black300 transition shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-brand-army hover:bg-brand-dark text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Raise Request</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex items-center justify-between gap-2 p-1.5 bg-surface border border-[#E0DED7] rounded-full shadow-sm max-w-md">
        {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`flex-1 py-1.5 px-3 rounded-full text-xs font-bold transition font-mono ${
              statusFilter === st
                ? "bg-paper-black300 text-white shadow-sm"
                : "text-paper-grey200 hover:text-paper-black300"
            }`}
          >
            {st === "ALL" ? "All Issues" : st.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      {isLoading ? (
        <div className="p-12 bg-surface dark:bg-[#19251D] rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] flex items-center justify-center">
          <CivicSyncLoader size="md" text="Loading maintenance tickets..." />
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-4xl border border-[#E0DED7] bg-surface text-center space-y-3 shadow-card">
          <CheckCircle2 className="w-8 h-8 text-brand-army mx-auto" />
          <h3 className="text-sm font-bold text-paper-black300">No complaints matching filter</h3>
          <p className="text-xs text-paper-grey200 max-w-sm mx-auto">
            Try switching filters or click 'Raise Request' to submit a new maintenance issue.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((c) => (
            <ComplaintCard key={c.id} complaint={c} onRefresh={fetchComplaints} />
          ))}
        </div>
      )}

      {isModalOpen && (
        <NewComplaintModal
          onClose={() => setIsModalOpen(false)}
          onCreated={fetchComplaints}
        />
      )}
    </div>
  );
}
