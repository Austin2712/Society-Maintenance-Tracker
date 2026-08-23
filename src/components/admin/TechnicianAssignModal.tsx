"use client";

import React, { useState } from "react";
import { ComplaintWithRelations } from "@/types";
import { X, Wrench, Send } from "lucide-react";
import { toast } from "sonner";

interface TechnicianAssignModalProps {
  complaint: ComplaintWithRelations;
  onClose: () => void;
  onAssigned: (updated: ComplaintWithRelations) => void;
}

const PRESET_TECHNICIANS = [
  { name: "Rajesh Kumar (Apex Plumbing)", phone: "+1 (555) 019-4455", category: "Plumbing" },
  { name: "Suresh Sharma (Volt Electricals)", phone: "+1 (555) 019-3321", category: "Electrical" },
  { name: "Anand Verma (Schindler AMC Desk)", phone: "+1 (555) 019-5438", category: "Elevator" },
  { name: "Mohammed Ali (Craftsman Carpentry)", phone: "+1 (555) 019-7788", category: "Carpentry & Masonry" },
  { name: "PestGuard Express (Specialist)", phone: "+1 (555) 019-6611", category: "Pest Control" },
];

export function TechnicianAssignModal({
  complaint,
  onClose,
  onAssigned,
}: TechnicianAssignModalProps) {
  const [technicianName, setTechnicianName] = useState(complaint.assignedTechnicianName || "");
  const [technicianPhone, setTechnicianPhone] = useState(complaint.assignedTechnicianPhone || "");
  const [estimatedCost, setEstimatedCost] = useState<string>(
    complaint.estimatedCost ? String(complaint.estimatedCost) : ""
  );
  const [scheduledTime, setScheduledTime] = useState("Today within 2 hours");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectPreset = (preset: { name: string; phone: string }) => {
    setTechnicianName(preset.name);
    setTechnicianPhone(preset.phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!technicianName.trim() || !technicianPhone.trim()) {
      toast.error("Please enter technician name and contact phone");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/assign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          technicianName: technicianName.trim(),
          technicianPhone: technicianPhone.trim(),
          estimatedCost: estimatedCost ? parseFloat(estimatedCost) : undefined,
          scheduledTime: scheduledTime.trim() || undefined,
          note: note.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.complaint) {
        toast.success(
          `Technician assigned! 4-Digit Completion OTP generated: ${data.completionOtp}`
        );
        onAssigned(data.complaint);
        onClose();
      } else {
        toast.error(data.error || "Assignment failed");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#D5DFD7] dark:border-[#283C2F] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FDF7EE] dark:bg-[#251F14] flex items-center justify-center text-paper-beige300 dark:text-[#E5D5B8]">
              <Wrench className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-paper-black300 dark:text-white text-sm">
              Dispatch Technician &bull; #{complaint.id.slice(0, 8)}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white hover:bg-canvas">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preset Quick Select Chips */}
        <div>
          <label className="block text-[11px] font-mono uppercase text-paper-grey200 font-bold mb-1.5">
            Quick Select Approved Society Vendors
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_TECHNICIANS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className="px-3 py-1 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-canvas dark:bg-[#121D16] hover:bg-[#EAE8E1] dark:hover:bg-[#223328] text-[11px] text-paper-black300 dark:text-white font-bold transition shadow-sm"
              >
                {preset.name.split(" ")[0]} ({preset.category})
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                Technician / Agency
              </label>
              <input
                type="text"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                required
                className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={technicianPhone}
                onChange={(e) => setTechnicianPhone(e.target.value)}
                placeholder="+1 (555) 019-4455"
                required
                className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                Estimated Budget ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
                placeholder="e.g. 75.00"
                className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                Scheduled ETA
              </label>
              <input
                type="text"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                placeholder="e.g. Today 2:00 PM"
                className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
              Work Instructions
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Please bring replacement PVC trap fittings..."
              rows={2}
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl p-3 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#E6EFEA] dark:bg-[#1E2E25] border border-brand-soft/60 dark:border-[#2E4A3B] text-[11px] text-brand-army dark:text-brand-soft font-medium">
            <strong>Automatic OTP Security:</strong> Submitting will transition this ticket to <strong>IN_PROGRESS</strong>, generate a 4-digit resident completion OTP, and dispatch a notification email.
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#D5DFD7] dark:border-[#283C2F]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] text-xs text-paper-grey200 hover:text-paper-black300 dark:hover:text-white font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Dispatching..." : "Assign Vendor & Generate OTP"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
