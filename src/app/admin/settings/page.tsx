"use client";

import React, { useEffect, useState } from "react";
import { Sliders, Save, Clock, Trash2, AlertTriangle, ShieldAlert, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const [societyName, setSocietyName] = useState("CivicSync Grand Residencies");
  const [overdueThresholdDays, setOverdueThresholdDays] = useState(3);
  const [autoEmailNotifications, setAutoEmailNotifications] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Delete account confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.config) {
          setSocietyName(data.config.societyName || "CivicSync Grand Residencies");
          setOverdueThresholdDays(data.config.overdueThresholdDays ?? 3);
          setAutoEmailNotifications(data.config.autoEmailNotifications ?? true);
        }
      }
    } catch (e) {
      toast.error("Failed to load society settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          societyName,
          overdueThresholdDays: Number(overdueThresholdDays),
          autoEmailNotifications,
        }),
      });

      if (res.ok) {
        toast.success("Settings saved & Overdue SLA recalculated across all complaints!");
      } else {
        toast.error("Failed to save settings");
      }
    } catch (error) {
      toast.error("Network error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") {
      toast.error("Please type DELETE to confirm admin account deletion.");
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch("/api/user/delete", {
        method: "DELETE",
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Admin Account deleted", {
          description: "Your administrator account credentials have been removed.",
          duration: 6000,
        });

        try {
          localStorage.removeItem("civicsync_user");
        } catch (e) {}

        window.location.replace("/login");
      } else {
        toast.error(data.error || "Failed to delete admin account");
      }
    } catch (err) {
      toast.error("Network error deleting account");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in">
      <div>
        <h1 className="text-2xl font-bold text-paper-black300 dark:text-white tracking-tight">
          Society SLA & Policy Settings
        </h1>
        <p className="text-xs text-paper-grey200 font-medium">
          Configure society parameters, automated overdue escalation thresholds, and notification pipelines.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-6 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#D5DFD7] dark:border-[#283C2F]">
            <div className="w-10 h-10 rounded-2xl bg-[#E6EFEA] dark:bg-[#203026] flex items-center justify-center text-brand-army dark:text-brand-soft">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-paper-black300 dark:text-white">Society Identification</h3>
              <p className="text-xs text-paper-grey200 font-medium">Primary community naming used on PDF work orders and emails.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
              Society Official Name
            </label>
            <input
              type="text"
              value={societyName}
              onChange={(e) => setSocietyName(e.target.value)}
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-bold"
              required
            />
          </div>
        </div>

        <div className="p-6 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#D5DFD7] dark:border-[#283C2F]">
            <div className="w-10 h-10 rounded-2xl bg-[#FDF7EE] dark:bg-[#282115] flex items-center justify-center text-paper-beige300">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-paper-black300 dark:text-white">Dynamic SLA Overdue Threshold</h3>
              <p className="text-xs text-paper-grey200 font-medium">Controls when open complaints are flagged as overdue and escalated.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
              Maximum Resolution Days (Current: {overdueThresholdDays} Days)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={1}
                max={14}
                value={overdueThresholdDays}
                onChange={(e) => setOverdueThresholdDays(Number(e.target.value))}
                className="w-full h-2 bg-canvas dark:bg-[#121D16] rounded-lg appearance-none cursor-pointer accent-brand-army"
              />
              <span className="font-mono text-sm font-extrabold text-paper-black300 dark:text-white w-16 text-center px-3 py-1 rounded-full bg-surface border border-[#D5DFD7] dark:border-[#283C2F] shadow-sm">
                {overdueThresholdDays}d
              </span>
            </div>
            <p className="text-[11px] text-paper-grey200 mt-2 font-medium">
              Complaints open for more than {overdueThresholdDays} days without resolution are automatically marked overdue.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs transition shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Saving Settings..." : "Save Policy Configuration"}</span>
          </button>
        </div>
      </form>

      {/* Danger Zone: Delete Admin Account */}
      <div className="p-6 rounded-4xl border border-paper-red/30 bg-paper-softRed/20 dark:bg-[#281615]/30 shadow-card space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-paper-softRed dark:bg-[#3B1C1B] flex items-center justify-center text-paper-red">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-paper-red">Danger Zone: Delete Admin Account</h3>
            <p className="text-xs text-paper-grey200 font-medium">
              Permanently remove your committee administrator account and credentials.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs text-paper-grey200 font-medium">
            This action cannot be undone. You will be signed out immediately.
          </span>

          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText("");
              setShowDeleteModal(true);
            }}
            className="px-5 py-2.5 rounded-full bg-paper-red hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface dark:bg-[#19251D] border border-paper-red/40 rounded-4xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-in zoom-in-95 relative">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-paper-softRed dark:bg-[#3B1C1B] text-paper-red flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-extrabold text-paper-red">
                Delete Administrator Account?
              </h2>
              <p className="text-xs text-paper-grey200 max-w-sm mx-auto font-medium">
                Are you sure you want to delete this admin account? Your unique Admin ID and management permissions will be permanently removed.
              </p>
            </div>

            <form onSubmit={handleDeleteAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                  Type <span className="text-paper-red">DELETE</span> to confirm:
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  required
                  className="w-full bg-canvas dark:bg-[#121D16] border border-paper-red/40 rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono font-bold focus:outline-none focus:border-paper-red"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="py-2.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white text-xs font-bold hover:bg-canvas transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={deleteConfirmText.trim().toUpperCase() !== "DELETE" || isDeleting}
                  className="py-2.5 rounded-full bg-paper-red hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition disabled:opacity-40 shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeleting ? "Erasing..." : "Confirm & Delete"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
