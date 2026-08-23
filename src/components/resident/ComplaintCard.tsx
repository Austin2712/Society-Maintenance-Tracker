"use client";

import React, { useState } from "react";
import { ComplaintWithRelations } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate, formatTimeAgo } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Star,
  RotateCcw,
  Image as ImageIcon,
  MessageSquare,
  Wrench,
  PhoneCall,
} from "lucide-react";
import { toast } from "sonner";

interface ComplaintCardProps {
  complaint: ComplaintWithRelations;
  onRefresh: () => void;
}

export function ComplaintCard({ complaint, onRefresh }: ComplaintCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [rating, setRating] = useState<number>(complaint.rating || 5);
  const [feedback, setFeedback] = useState<string>(complaint.feedback || "");
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [showReopenForm, setShowReopenForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isResolved = complaint.status === "RESOLVED";
  const resolvedTimestamp = complaint.resolvedAt ? new Date(complaint.resolvedAt).getTime() : 0;
  const hoursSinceResolved = (Date.now() - resolvedTimestamp) / (1000 * 60 * 60);
  const canReopen = isResolved && hoursSinceResolved <= 48;
  const hoursRemainingToReopen = Math.max(0, Math.floor(48 - hoursSinceResolved));

  const getStepState = () => {
    if (complaint.status === "RESOLVED") return 3;
    if (complaint.status === "IN_PROGRESS") return 2;
    return 1;
  };
  const currentStep = getStepState();

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/reopen`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RATING",
          rating,
          feedback,
        }),
      });

      if (res.ok) {
        toast.success("Thank you for your rating!");
        setShowRatingForm(false);
        onRefresh();
      } else {
        toast.error("Failed to submit rating");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/reopen`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REOPEN",
          reopenReason,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Complaint reopened! Facility team notified.");
        setShowReopenForm(false);
        onRefresh();
      } else {
        toast.error(data.error || "Failed to reopen complaint");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface overflow-hidden shadow-card hover:border-brand-army/40 transition-all">
      {/* Main Card Summary */}
      <div className="p-6 space-y-5">
        {/* Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-paper-grey200">#{complaint.id.slice(0, 8)}</span>
            <span className="px-3 py-0.5 rounded-full bg-canvas dark:bg-[#223328] text-paper-black300 dark:text-white border border-[#D5DFD7] dark:border-[#283C2F] font-mono text-xs font-semibold">
              {complaint.category}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge priority={complaint.priority} size="sm" />
            <StatusBadge status={complaint.status} isOverdue={complaint.isOverdue} size="sm" />
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="text-base font-bold text-paper-black300 dark:text-white">{complaint.title}</h3>
          <p className="text-xs text-paper-grey200 mt-1 line-clamp-2 leading-relaxed font-medium">
            {complaint.description}
          </p>
        </div>

        {/* Visual Progress Stepper */}
        <div className="pt-2 pb-1 bg-canvas dark:bg-[#121D16] p-4 rounded-2xl border border-[#D5DFD7] dark:border-[#283C2F]">
          <div className="relative flex items-center justify-between">
            {/* Step 1: Open */}
            <div className="flex flex-col items-center gap-1 z-10">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono transition shadow-sm ${
                  currentStep >= 1
                    ? "bg-brand-army text-white"
                    : "bg-[#EAE8E1] dark:bg-[#26382C] text-paper-grey200"
                }`}
              >
                1
              </div>
              <span className="text-[10px] font-mono font-bold text-paper-black300 dark:text-white">Registered</span>
            </div>

            {/* Connecting Line 1-2 */}
            <div
              className={`flex-1 h-1 mx-2 rounded-full ${
                currentStep >= 2 ? "bg-paper-beige300" : "bg-[#EAE8E1] dark:bg-[#26382C]"
              }`}
            />

            {/* Step 2: In Progress */}
            <div className="flex flex-col items-center gap-1 z-10">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono transition shadow-sm ${
                  currentStep >= 2
                    ? "bg-paper-beige300 text-white"
                    : "bg-[#EAE8E1] dark:bg-[#26382C] text-paper-grey200"
                }`}
              >
                2
              </div>
              <span className="text-[10px] font-mono font-bold text-paper-black300 dark:text-white">In Progress</span>
            </div>

            {/* Connecting Line 2-3 */}
            <div
              className={`flex-1 h-1 mx-2 rounded-full ${
                currentStep >= 3 ? "bg-brand-army" : "bg-[#EAE8E1] dark:bg-[#26382C]"
              }`}
            />

            {/* Step 3: Resolved */}
            <div className="flex flex-col items-center gap-1 z-10">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono transition shadow-sm ${
                  currentStep >= 3
                    ? "bg-brand-army text-white"
                    : "bg-[#EAE8E1] dark:bg-[#26382C] text-paper-grey200"
                }`}
              >
                3
              </div>
              <span className="text-[10px] font-mono font-bold text-paper-black300 dark:text-white">Resolved</span>
            </div>
          </div>
        </div>

        {/* Assigned Technician & Completion OTP Box */}
        {complaint.assignedTechnicianName && (
          <div className="p-4 rounded-2xl border border-paper-beige200 dark:border-[#594828] bg-[#FDF7EE] dark:bg-[#251F14] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-paper-beige300 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" /> Assigned: {complaint.assignedTechnicianName}
              </span>
              {complaint.assignedTechnicianPhone && (
                <a
                  href={`tel:${complaint.assignedTechnicianPhone}`}
                  className="px-3 py-1 rounded-full bg-surface border border-paper-beige200 dark:border-[#594828] text-paper-beige300 text-xs font-mono font-bold flex items-center gap-1 hover:bg-[#F9EDE0] dark:hover:bg-[#352A18] transition shadow-sm"
                >
                  <PhoneCall className="w-3 h-3" /> Call
                </a>
              )}
            </div>

            {/* Resident Completion OTP Code */}
            {complaint.completionOtp && !complaint.isOtpVerified && complaint.status !== "RESOLVED" && (
              <div className="pt-2 border-t border-paper-beige200/60 dark:border-[#594828]/60 flex items-center justify-between bg-surface p-3 rounded-xl">
                <div>
                  <p className="text-[10px] font-mono uppercase text-paper-grey200 font-bold">Your Completion Verification OTP</p>
                  <p className="text-[10px] text-paper-grey200">Share with technician only when work is completed</p>
                </div>
                <div className="px-3.5 py-1 rounded-full bg-brand-army text-white font-mono font-extrabold text-sm tracking-widest shadow-sm">
                  {complaint.completionOtp}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Resolved Actions & Ratings */}
        {isResolved && (
          <div className="p-4 rounded-2xl border border-brand-soft/60 dark:border-[#2E4A3B] bg-paper-softGreen dark:bg-[#1E2E25] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-army dark:text-brand-soft" />
                <span className="text-xs font-bold text-brand-army dark:text-brand-soft">
                  Issue Marked Resolved {complaint.isOtpVerified ? "(Verified via OTP)" : ""}
                </span>
              </div>

              {canReopen && (
                <button
                  onClick={() => setShowReopenForm(!showReopenForm)}
                  className="px-3 py-1 rounded-full bg-surface border border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white hover:text-paper-red text-xs font-mono font-bold flex items-center gap-1.5 transition shadow-sm"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reopen ({hoursRemainingToReopen}h left)
                </button>
              )}
            </div>

            {complaint.rating ? (
              <div className="flex items-center gap-2 pt-1 border-t border-brand-soft/40 dark:border-[#2E4A3B] text-xs">
                <span className="text-paper-grey200 font-medium">Your Rating:</span>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < complaint.rating! ? "text-paper-beige300 fill-paper-beige300" : "text-[#DCDAD2] dark:text-[#384E40]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowRatingForm(!showRatingForm)}
                className="text-xs font-mono text-brand-army dark:text-brand-soft font-bold hover:underline flex items-center gap-1"
              >
                <Star className="w-3.5 h-3.5" /> Rate service quality
              </button>
            )}
          </div>
        )}

        {/* Rating Submission Form */}
        {showRatingForm && (
          <form onSubmit={handleRatingSubmit} className="p-4 rounded-2xl border border-[#D5DFD7] dark:border-[#283C2F] bg-canvas dark:bg-[#121D16] space-y-3">
            <h4 className="text-xs font-bold text-paper-black300 dark:text-white">Rate Maintenance Resolution</h4>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button key={val} type="button" onClick={() => setRating(val)} className="p-1">
                  <Star
                    className={`w-5 h-5 ${
                      val <= rating ? "fill-paper-beige300 text-paper-beige300" : "text-[#DCDAD2] dark:text-[#384E40]"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-mono text-paper-grey200 ml-2">{rating} of 5 Stars</span>
            </div>

            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Optional feedback for management..."
              rows={2}
              className="w-full bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-xl p-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army"
            />

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowRatingForm(false)} className="px-3 py-1 text-xs text-paper-grey200">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white text-xs font-bold shadow-sm">
                Save Rating
              </button>
            </div>
          </form>
        )}

        {/* Reopen Form */}
        {showReopenForm && (
          <form onSubmit={handleReopenSubmit} className="p-4 rounded-2xl border border-paper-red/30 dark:border-paper-red/40 bg-paper-softRed dark:bg-[#281615] space-y-3">
            <h4 className="text-xs font-bold text-paper-red">Reopen Request (48h SLA)</h4>
            <textarea
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Explain why issue requires further action..."
              rows={2}
              required
              className="w-full bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-xl p-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-paper-red"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowReopenForm(false)} className="px-3 py-1 text-xs text-paper-grey200">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 rounded-full bg-paper-red text-white text-xs font-bold shadow-sm">
                Confirm Reopen
              </button>
            </div>
          </form>
        )}

        {/* Footer Toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-[#D5DFD7] dark:border-[#283C2F] text-xs text-paper-grey200 font-mono">
          <span>Filed {formatTimeAgo(complaint.createdAt)}</span>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-paper-black300 dark:text-white hover:text-brand-army dark:hover:text-brand-soft font-bold transition"
          >
            <span>{isExpanded ? "Hide Details" : "View Audit History"}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded Accordion */}
      {isExpanded && (
        <div className="p-6 border-t border-[#D5DFD7] dark:border-[#283C2F] bg-[#FAF9F6] dark:bg-[#121D16] space-y-4">
          {complaint.photoUrl && (
            <div>
              <h5 className="text-[11px] font-mono uppercase text-paper-grey200 mb-2 flex items-center gap-1 font-bold">
                <ImageIcon className="w-3.5 h-3.5" /> Photo Evidence
              </h5>
              <div className="w-full max-w-sm rounded-2xl overflow-hidden border border-[#D5DFD7] dark:border-[#283C2F]">
                <img src={complaint.photoUrl} alt="Photo" className="w-full h-auto object-cover max-h-56" />
              </div>
            </div>
          )}

          <div>
            <h5 className="text-[11px] font-mono uppercase text-paper-grey200 mb-3 flex items-center gap-1 font-bold">
              <MessageSquare className="w-3.5 h-3.5" /> Status Timeline
            </h5>

            <div className="relative border-l-2 border-[#D5DFD7] dark:border-[#283C2F] ml-2 pl-4 space-y-4">
              {complaint.history?.map((h, i) => (
                <div key={h.id || i} className="relative text-xs space-y-1">
                  <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand-army" />
                  <div className="flex items-center justify-between text-paper-grey200">
                    <span className="font-bold text-paper-black300 dark:text-white">{h.actor?.name || "System"}</span>
                    <span className="font-mono text-[10px]">{formatDate(h.timestamp)}</span>
                  </div>
                  <div className="font-mono text-[11px] text-brand-army dark:text-brand-soft font-bold">
                    Status: {h.newStatus}
                  </div>
                  {h.note && (
                    <p className="text-paper-black300 dark:text-white bg-surface p-2 rounded-xl border border-[#D5DFD7] dark:border-[#283C2F] text-[11px] italic font-medium">
                      "{h.note}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
