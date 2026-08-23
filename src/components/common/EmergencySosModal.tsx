"use client";

import React, { useEffect, useState } from "react";
import { EmergencyContactItem } from "@/types";
import {
  X,
  PhoneCall,
  ShieldAlert,
  Flame,
  Zap,
  Building,
  HeartPulse,
  Wrench,
  AlertTriangle,
  Send,
} from "lucide-react";
import { toast } from "sonner";

interface EmergencySosModalProps {
  onClose: () => void;
}

export function EmergencySosModal({ onClose }: EmergencySosModalProps) {
  const [contacts, setContacts] = useState<EmergencyContactItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sosType, setSosType] = useState<string>("LIFT_ENTRAPMENT");
  const [sosLocation, setSosLocation] = useState("");
  const [sosDescription, setSosDescription] = useState("");
  const [isSendingSos, setIsSendingSos] = useState(false);

  useEffect(() => {
    fetch("/api/emergency-contacts")
      .then((res) => res.json())
      .then((data) => {
        if (data.contacts) setContacts(data.contacts);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "ELEVATOR":
        return <Building className="w-4 h-4 text-brand-dark dark:text-brand-soft" />;
      case "FIRE_SAFETY":
        return <Flame className="w-4 h-4 text-paper-red" />;
      case "SECURITY":
        return <ShieldAlert className="w-4 h-4 text-paper-beige300" />;
      case "ELECTRICIAN":
        return <Zap className="w-4 h-4 text-paper-beige300" />;
      case "MEDICAL":
        return <HeartPulse className="w-4 h-4 text-paper-red" />;
      case "PLUMBER":
      default:
        return <Wrench className="w-4 h-4 text-brand-army dark:text-brand-soft" />;
    }
  };

  const handleSosSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingSos(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: sosType === "LIFT_ENTRAPMENT" ? "Elevator" : "Security & Gate",
          title: `🚨 EMERGENCY SOS: ${sosType.replace(/_/g, " ")} - ${sosLocation}`,
          description: `URGENT INCIDENT REPORTED at ${sosLocation}: ${sosDescription}`,
          priority: "HIGH",
        }),
      });

      if (res.ok) {
        toast.error("🚨 EMERGENCY SOS BROADCAST SENT TO FACILITY TEAM & GUARDS!", {
          duration: 8000,
        });
        onClose();
      } else {
        toast.error("SOS failed to transmit. Please call the emergency numbers below immediately.");
      }
    } catch (e) {
      toast.error("Connection error. Please dial emergency numbers directly.");
    } finally {
      setIsSendingSos(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D5DFD7] dark:border-[#283C2F] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-paper-softRed dark:bg-[#281615] flex items-center justify-center text-paper-red animate-pulse">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-paper-black300 dark:text-white text-sm">24x7 Emergency Directory & SOS Hub</h3>
              <p className="text-[11px] text-paper-grey200 font-mono">CivicSync Community Crisis Response</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white hover:bg-canvas">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1-Tap Emergency SOS Alert Trigger */}
        <form onSubmit={handleSosSubmit} className="p-5 rounded-3xl border border-paper-red/30 dark:border-paper-red/40 bg-paper-softRed dark:bg-[#281615] space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-bold font-mono text-paper-red uppercase">
            <AlertTriangle className="w-4 h-4 animate-bounce" />
            <span>Instant Incident SOS Broadcast</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-paper-black300 dark:text-white font-bold mb-1">Emergency Type</label>
              <select
                value={sosType}
                onChange={(e) => setSosType(e.target.value)}
                className="w-full bg-surface dark:bg-[#121D16] border border-paper-red/30 dark:border-paper-red/40 rounded-full px-3 py-2 text-xs text-paper-red font-mono font-bold"
              >
                <option value="LIFT_ENTRAPMENT">Elevator Entrapment / Breakdown</option>
                <option value="WATER_PIPE_BURST">Major Water Pipe Burst / Flooding</option>
                <option value="ELECTRICAL_FIRE_SPARK">Electrical Spark / Smoke Hazard</option>
                <option value="SECURITY_BREACH">Security Intrusion / Gate Issue</option>
                <option value="MEDICAL_EMERGENCY">Medical Emergency at Flat</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-paper-black300 dark:text-white font-bold mb-1">Exact Location (Tower / Flat)</label>
              <input
                type="text"
                value={sosLocation}
                onChange={(e) => setSosLocation(e.target.value)}
                placeholder="e.g. Tower B - Passenger Lift #2"
                required
                className="w-full bg-surface dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-medium placeholder-paper-grey200"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-paper-black300 dark:text-white font-bold mb-1">Brief Description</label>
            <input
              type="text"
              value={sosDescription}
              onChange={(e) => setSosDescription(e.target.value)}
              placeholder="e.g. 2 passengers stuck between 5th & 6th floor, fan running."
              required
              className="w-full bg-surface dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-medium placeholder-paper-grey200"
            />
          </div>

          <button
            type="submit"
            disabled={isSendingSos}
            className="w-full py-2.5 rounded-full bg-paper-red hover:bg-paper-red/90 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-md disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {isSendingSos ? "Broadcasting SOS..." : "Broadcast Immediate SOS Alert to Security & Admins"}
          </button>
        </form>

        {/* 24x7 Facility Hotline Cards */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono uppercase text-paper-grey200 font-bold tracking-wider">
            24x7 On-Call Facility Directory
          </h4>

          {isLoading ? (
            <div className="p-6 text-center text-paper-grey200 font-mono text-xs animate-pulse">
              Loading emergency contacts...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-canvas dark:bg-[#121D16] flex items-center justify-between hover:border-brand-army/40 transition shadow-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-2xl bg-surface border border-[#D5DFD7] dark:border-[#283C2F]">
                      {getCategoryIcon(c.category)}
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-paper-black300 dark:text-white">{c.serviceName}</h5>
                      <p className="text-[10px] text-paper-grey200 font-mono">{c.contactPerson || "Facility Team"}</p>
                    </div>
                  </div>

                  <a
                    href={`tel:${c.phone}`}
                    className="p-2 rounded-full bg-brand-army hover:bg-brand-armyDark text-white transition flex items-center gap-1 text-xs font-mono font-bold shrink-0 shadow-sm"
                    title={`Call ${c.phone}`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
