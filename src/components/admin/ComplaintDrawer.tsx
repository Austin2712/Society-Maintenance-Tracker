"use client";

import React, { useState } from "react";
import { ComplaintWithRelations, ComplaintStatus, Priority } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TechnicianAssignModal } from "@/components/admin/TechnicianAssignModal";
import { formatDate, formatTimeAgo, calculateDaysOpen } from "@/lib/utils";
import {
  X,
  User,
  Building,
  Phone,
  Mail,
  Printer,
  Sparkles,
  AlertTriangle,
  History,
  ExternalLink,
  Wrench,
  KeyRound,
  ShieldCheck,
  Send,
} from "lucide-react";
import { toast } from "sonner";

interface ComplaintDrawerProps {
  complaint: ComplaintWithRelations | null;
  isOpen?: boolean;
  onClose: () => void;
  onUpdate?: (updated: ComplaintWithRelations) => void;
  onUpdated?: () => void;
  onOpenPdf?: (complaint: ComplaintWithRelations) => void;
  onOpenWorkOrder?: (complaint: ComplaintWithRelations) => void;
}

export function ComplaintDrawer({
  complaint,
  isOpen = true,
  onClose,
  onUpdate,
  onUpdated,
  onOpenPdf,
  onOpenWorkOrder,
}: ComplaintDrawerProps) {
  const handleOpenPdf = onOpenPdf || onOpenWorkOrder || (() => {});
  const handleUpdate = onUpdate || (() => { if (onUpdated) onUpdated(); });
  const [status, setStatus] = useState<ComplaintStatus>(complaint?.status || "OPEN");
  const [priority, setPriority] = useState<Priority>(complaint?.priority || "MEDIUM");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [verifyOtpInput, setVerifyOtpInput] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  if (!complaint) return null;

  const daysOpen = calculateDaysOpen(complaint.createdAt, complaint.resolvedAt);

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          note: note.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.complaint) {
        toast.success("Complaint updated & audit log recorded");
        handleUpdate(data.complaint);
        setNote("");
      } else {
        toast.error(data.error || "Update failed");
      }
    } catch (e) {
      toast.error("Failed to connect to server");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyOtpInput.trim().length !== 4) {
      toast.error("Please enter 4-digit OTP");
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: verifyOtpInput.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.complaint) {
        toast.success("Work verified with Resident OTP! Ticket marked RESOLVED.");
        handleUpdate(data.complaint);
        setStatus("RESOLVED");
        setVerifyOtpInput("");
      } else {
        toast.error(data.error || "OTP verification failed");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-sm flex justify-end animate-in fade-in">
        <div className="w-full max-w-2xl bg-surface border-l border-[#D5DFD7] dark:border-[#283C2F] h-full flex flex-col shadow-2xl overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-[#D5DFD7] dark:border-[#283C2F] sticky top-0 bg-surface/95 backdrop-blur-md z-10 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="font-mono text-xs text-paper-grey200">#{complaint.id.slice(0, 8)}</span>
                <StatusBadge status={complaint.status} isOverdue={complaint.isOverdue} size="sm" />
                <StatusBadge priority={complaint.priority} size="sm" />
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-canvas dark:bg-[#223328] text-paper-black300 dark:text-white border border-[#D5DFD7] dark:border-[#283C2F] font-mono font-medium">
                  {complaint.category}
                </span>
              </div>
              <h2 className="text-xl font-bold text-paper-black300 dark:text-white">{complaint.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAssignModalOpen(true)}
                className="p-2 rounded-full border border-paper-beige200 dark:border-[#594828] bg-[#FDF7EE] dark:bg-[#251F14] hover:bg-[#F9EDE0] text-paper-beige300 dark:text-[#E5D5B8] transition text-xs flex items-center gap-1.5 font-bold"
                title="Assign Technician"
              >
                <Wrench className="w-4 h-4" />
                <span className="hidden sm:inline">Assign</span>
              </button>

              <button
                onClick={() => handleOpenPdf(complaint)}
                className="p-2 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 transition text-xs flex items-center gap-1.5 font-bold shadow-sm"
                title="Generate PDF Work Order"
              >
                <Printer className="w-4 h-4 text-brand-army dark:text-brand-soft" />
                <span className="hidden sm:inline">Work Order</span>
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white hover:bg-canvas transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content Body */}
          <div className="p-6 space-y-6 flex-1 bg-[#FAF9F6]/40 dark:bg-[#101813]/60">
            {/* Overdue Banner */}
            {complaint.isOverdue && (
              <div className="p-4 rounded-2xl bg-paper-softRed dark:bg-[#281615] border border-paper-red/30 dark:border-paper-red/40 flex items-center justify-between text-xs text-paper-red">
                <div className="flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>SLA Threshold Exceeded:</strong> Open for {daysOpen} days (Threshold is 3 days).
                  </span>
                </div>
              </div>
            )}

            {/* Assigned Technician Card */}
            {complaint.assignedTechnicianName && (
              <div className="rounded-3xl border border-paper-beige200 dark:border-[#594828] bg-[#FDF7EE] dark:bg-[#251F14] p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-paper-beige300 dark:text-[#E5D5B8] flex items-center gap-1.5 font-bold">
                    <Wrench className="w-3.5 h-3.5" /> Assigned Vendor / Technician
                  </h4>
                  {complaint.isOtpVerified ? (
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-paper-softGreen dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified with OTP
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-surface text-paper-beige300 font-bold border border-paper-beige200 dark:border-[#594828]">
                      Dispatched
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <p className="text-paper-black300 dark:text-white font-medium">
                    <strong>Vendor:</strong> {complaint.assignedTechnicianName}
                  </p>
                  <p className="text-paper-black300 dark:text-white font-mono">
                    <strong>Phone:</strong> {complaint.assignedTechnicianPhone}
                  </p>
                </div>

                {!complaint.isOtpVerified && complaint.status !== "RESOLVED" && (
                  <form onSubmit={handleVerifyOtp} className="pt-2 border-t border-paper-beige200/60 dark:border-[#594828]/60 flex items-center gap-2">
                    <div className="relative flex-1">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-paper-grey200" />
                      <input
                        type="text"
                        maxLength={4}
                        value={verifyOtpInput}
                        onChange={(e) => setVerifyOtpInput(e.target.value)}
                        placeholder="Enter 4-Digit Resident OTP"
                        className="w-full pl-9 pr-3 py-2 bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-full text-xs font-mono text-paper-black300 dark:text-white placeholder-paper-grey200 font-bold"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isVerifyingOtp}
                      className="px-4 py-2 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs transition shadow-sm disabled:opacity-50"
                    >
                      {isVerifyingOtp ? "Verifying..." : "Verify & Close"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Resident Details Box */}
            <div className="rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface p-5 space-y-3 shadow-card">
              <h4 className="text-xs font-mono uppercase tracking-wider text-paper-grey200 font-bold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Resident Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 text-paper-black300 dark:text-white">
                  <User className="w-3.5 h-3.5 text-paper-grey200" />
                  <span className="font-bold">{complaint.resident.name}</span>
                </div>
                <div className="flex items-center gap-2 text-paper-black300 dark:text-white">
                  <Building className="w-3.5 h-3.5 text-paper-grey200" />
                  <span>Flat: <strong className="font-mono">{complaint.resident.flatNumber || "N/A"}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-paper-grey200">
                  <Mail className="w-3.5 h-3.5 text-paper-grey200" />
                  <span className="truncate">{complaint.resident.email}</span>
                </div>
                <div className="flex items-center gap-2 text-paper-grey200">
                  <Phone className="w-3.5 h-3.5 text-paper-grey200" />
                  <span>{complaint.resident.phone || "No phone"}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface p-5 space-y-2 shadow-card">
              <h4 className="text-xs font-mono uppercase tracking-wider text-paper-grey200 font-bold">
                Complaint Description
              </h4>
              <div className="text-xs text-paper-black300 dark:text-white leading-relaxed whitespace-pre-wrap font-medium">
                {complaint.description}
              </div>
            </div>

            {/* Photo Evidence */}
            {complaint.photoUrl && (
              <div className="rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface p-5 space-y-2 shadow-card">
                <h4 className="text-xs font-mono uppercase tracking-wider text-paper-grey200 font-bold">
                  Attached Photo Evidence
                </h4>
                <div className="relative group rounded-2xl overflow-hidden bg-black max-h-64 border border-[#D5DFD7] dark:border-[#283C2F]">
                  <img
                    src={complaint.photoUrl}
                    alt="Complaint evidence"
                    className="w-full h-auto object-cover max-h-64 rounded-2xl transition duration-300 group-hover:scale-105"
                  />
                  <a
                    href={complaint.photoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-2 right-2 px-3 py-1 rounded-full bg-black/80 text-[11px] text-white flex items-center gap-1 shadow-md"
                  >
                    <ExternalLink className="w-3 h-3" /> View Full
                  </a>
                </div>
              </div>
            )}

            {/* Status Transition Action Box */}
            <div className="p-5 rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface space-y-4 shadow-card">
              <h4 className="text-xs font-mono uppercase tracking-wider text-paper-black300 dark:text-white font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" /> Update Status & Record Audit Note
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-paper-grey200 mb-1 font-semibold">Status Workflow</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                    className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-semibold focus:outline-none focus:border-brand-army"
                  >
                    <option value="OPEN">OPEN (Under Review)</option>
                    <option value="IN_PROGRESS">IN_PROGRESS (Assigned)</option>
                    <option value="RESOLVED">RESOLVED (Closed)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-paper-grey200 mb-1 font-semibold">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-semibold focus:outline-none focus:border-brand-army"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-paper-grey200 mb-1 font-semibold">
                  Administrative Action Note
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Technician completed leak repair on 4th floor. Tested pressure."
                  rows={2}
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl p-3 text-xs text-paper-black300 dark:text-white placeholder-paper-grey200 focus:outline-none focus:border-brand-army"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSave}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs transition shadow-sm disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? "Updating..." : "Commit Status Change"}
                </button>
              </div>
            </div>

            {/* Audit History Timeline */}
            <div className="space-y-3 rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface p-5 shadow-card">
              <h4 className="text-xs font-mono uppercase tracking-wider text-paper-black300 dark:text-white font-bold flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-brand-dark dark:text-brand-soft" /> Complete Audit Trail ({complaint.history?.length || 0} Events)
              </h4>

              <div className="relative border-l-2 border-[#D5DFD7] dark:border-[#283C2F] ml-3 pl-5 space-y-6">
                {complaint.history?.map((item, idx) => (
                  <div key={item.id || idx} className="relative group text-xs space-y-1">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-surface border-2 border-brand-army" />

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-paper-black300 dark:text-white">
                        {item.actor?.name || "System"}{" "}
                        <span className="text-[10px] font-mono text-paper-grey200 font-normal">
                          ({item.actor?.role || "USER"})
                        </span>
                      </span>
                      <span className="text-[11px] text-paper-grey200 font-mono">
                        {formatDate(item.timestamp)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.previousStatus && (
                        <>
                          <span className="font-mono text-[11px] text-paper-grey200">{item.previousStatus}</span>
                          <span className="text-paper-grey200">&rarr;</span>
                        </>
                      )}
                      <span className="font-mono text-[11px] font-bold text-brand-army dark:text-brand-soft">
                        {item.newStatus}
                      </span>
                    </div>

                    {item.note && (
                      <p className="mt-1 p-2.5 rounded-xl bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white text-xs italic font-medium">
                        "{item.note}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isAssignModalOpen && (
        <TechnicianAssignModal
          complaint={complaint}
          onClose={() => setIsAssignModalOpen(false)}
          onAssigned={(updated) => {
            handleUpdate(updated);
            setStatus("IN_PROGRESS");
          }}
        />
      )}
    </>
  );
}
