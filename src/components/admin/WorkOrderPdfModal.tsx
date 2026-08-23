"use client";

import React, { useRef, useState } from "react";
import { ComplaintWithRelations } from "@/types";
import { formatShortDate } from "@/lib/utils";
import { X, Download, Printer } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";

interface WorkOrderPdfModalProps {
  complaint: ComplaintWithRelations | null;
  onClose: () => void;
}

export function WorkOrderPdfModal({ complaint, onClose }: WorkOrderPdfModalProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  if (!complaint) return null;

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    setIsExporting(true);
    try {
      const element = printRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Work-Order-${complaint.id.slice(0, 8)}.pdf`);
      toast.success("Work Order PDF downloaded successfully");
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const handleBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface border border-[#E0DED7] rounded-4xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between border-b border-[#E0DED7] pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#E6EFEA] flex items-center justify-center text-brand-army">
              <Printer className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-paper-black300 text-sm">Vendor Work Order Dispatch</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBrowserPrint}
              className="px-4 py-2 rounded-full border border-[#E0DED7] bg-surface hover:bg-[#F9F8F5] text-xs font-bold text-paper-black300 flex items-center gap-1.5 transition shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="px-4 py-2 rounded-full bg-brand-army hover:bg-brand-dark text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? "Generating..." : "Download PDF"}
            </button>
            <button onClick={onClose} className="p-2 text-paper-grey200 hover:text-paper-black300 rounded-full hover:bg-[#EAE8E1]">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Container (A4 Printable White Canvas) */}
        <div className="flex justify-center overflow-x-auto">
          <div
            ref={printRef}
            className="w-[680px] bg-white text-zinc-900 p-8 rounded-2xl shadow-xl font-sans text-xs border border-zinc-200"
          >
            {/* Society Document Header */}
            <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-4 mb-6">
              <div>
                <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight flex items-center gap-2">
                  GREENWOOD GRAND RESIDENCIES
                </h1>
                <p className="text-zinc-500 text-[11px] mt-0.5">Facility Management & Engineering Services</p>
                <p className="text-zinc-500 text-[11px]">Contact Desk: +1 (555) 019-2834 | support@greenwood.com</p>
              </div>
              <div className="text-right">
                <div className="inline-block bg-zinc-900 text-white px-3 py-1 font-mono font-bold text-xs rounded-full">
                  WORK ORDER
                </div>
                <p className="font-mono text-zinc-700 mt-1 font-semibold text-[11px]">
                  WO-#{complaint.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-zinc-500 text-[10px]">Issued: {formatShortDate(new Date())}</p>
              </div>
            </div>

            {/* Task Summary Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6 bg-zinc-50 p-4 rounded-xl border border-zinc-200">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                  Location / Resident Details
                </span>
                <p className="font-bold text-zinc-800 text-sm mt-0.5">{complaint.resident.name}</p>
                <p className="text-zinc-700 font-semibold mt-0.5">Flat / Unit: {complaint.resident.flatNumber || "N/A"}</p>
                <p className="text-zinc-600 mt-0.5">Phone: {complaint.resident.phone || "N/A"}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                  Ticket & Vendor Assignment
                </span>
                <p className="text-zinc-700 mt-0.5"><strong>Category:</strong> {complaint.category}</p>
                <p className="text-zinc-700 mt-0.5"><strong>Priority:</strong> {complaint.priority}</p>
                <p className="text-zinc-700 mt-0.5"><strong>Assigned Vendor:</strong> {complaint.assignedTechnicianName || "Unassigned"}</p>
                {complaint.assignedTechnicianPhone && (
                  <p className="text-zinc-700 mt-0.5"><strong>Vendor Contact:</strong> {complaint.assignedTechnicianPhone}</p>
                )}
              </div>
            </div>

            {/* Scope of Work */}
            <div className="mb-6">
              <h2 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-800 border-b border-zinc-200 pb-1 mb-2">
                Scope of Maintenance & Description
              </h2>
              <p className="font-bold text-zinc-900 text-sm mb-1">{complaint.title}</p>
              <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-zinc-800 leading-relaxed whitespace-pre-wrap">
                {complaint.description}
              </div>
            </div>

            {/* Attached Photo Evidence Thumbnail */}
            {complaint.photoUrl && (
              <div className="mb-6">
                <h2 className="text-xs uppercase font-mono font-bold tracking-wider text-zinc-800 border-b border-zinc-200 pb-1 mb-2">
                  Site Inspection Photo Evidence
                </h2>
                <div className="w-48 h-32 rounded-xl border border-zinc-300 overflow-hidden">
                  <img
                    src={complaint.photoUrl}
                    alt="Work order thumbnail"
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                </div>
              </div>
            )}

            {/* Service Sign-off Section with OTP status */}
            <div className="mt-8 pt-6 border-t-2 border-zinc-200 grid grid-cols-2 gap-8 text-zinc-700">
              <div>
                <p className="text-[11px] font-bold uppercase text-zinc-800 mb-8">Assigned Vendor / Technician Sign:</p>
                <div className="border-b border-zinc-400 w-48 mb-1" />
                <p className="text-[10px] text-zinc-500">
                  {complaint.assignedTechnicianName ? `${complaint.assignedTechnicianName} & Date` : "Name & Date of Completion"}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase text-zinc-800 mb-8">Resident Satisfaction Verification:</p>
                <div className="border-b border-zinc-400 w-48 mb-1" />
                <p className="text-[10px] text-zinc-500">
                  {complaint.isOtpVerified ? "✓ Verified via 4-Digit Resident OTP" : "Resident Signature"}
                </p>
              </div>
            </div>

            <div className="mt-8 text-center text-[10px] text-zinc-400 border-t border-zinc-100 pt-2 font-mono">
              Generated via Greenwood Grand Property Management Platform &bull; System Ref: {complaint.id}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
