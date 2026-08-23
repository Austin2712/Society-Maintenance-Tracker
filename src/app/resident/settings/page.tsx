"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Building,
  Phone,
  Camera,
  Trash2,
  AlertTriangle,
  Save,
  CheckCircle2,
  ShieldAlert,
  X,
  Lock,
} from "lucide-react";
import { toast } from "sonner";

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male", icon: "👨" },
  { value: "FEMALE", label: "Female", icon: "👩" },
  { value: "OTHER", label: "Other", icon: "🧑" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say", icon: "🔒" },
];

export default function ResidentSettingsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [flatNumber, setFlatNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("PREFER_NOT_TO_SAY");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Delete account confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/user/profile");
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setName(data.user.name || "");
          setEmail(data.user.email || "");
          setFlatNumber(data.user.flatNumber || "");
          setPhone(data.user.phone || "");
          setGender(data.user.gender || "PREFER_NOT_TO_SAY");
          setAvatarUrl(data.user.avatarUrl || "");
        }
      }
    } catch (e) {
      toast.error("Failed to load account settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, WebP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file must be under 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setAvatarUrl(data.url);
        toast.success("Photo uploaded! Click 'Save Changes' to update profile.");
      } else {
        toast.error(data.error || "Upload failed");
      }
    } catch (err) {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          flatNumber: flatNumber.trim(),
          avatarUrl: avatarUrl || null,
          gender,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Account settings updated successfully!");
        router.refresh();
      } else {
        toast.error(data.error || "Failed to update settings");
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
      toast.error("Please type DELETE to confirm account deletion.");
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch("/api/user/delete", {
        method: "DELETE",
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Account permanently deleted", {
          description: "All your personal data, tickets, and session records have been wiped.",
          duration: 6000,
        });

        // Clear local storage
        try {
          localStorage.removeItem("civicsync_user");
        } catch (e) {}

        // Redirect to register/home
        window.location.replace("/register");
      } else {
        toast.error(data.error || "Failed to delete account");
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
          Resident Account Settings
        </h1>
        <p className="text-xs text-paper-grey200 font-medium">
          Manage your personal profile details, apartment assignment, and account security.
        </p>
      </div>

      {/* Hidden Avatar Uploader */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarFileSelect}
        accept="image/*"
        className="hidden"
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="p-6 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-[#D5DFD7] dark:border-[#283C2F]">
            <div className="relative group">
              <div className="w-16 h-16 rounded-3xl bg-brand-army text-white flex items-center justify-center font-extrabold text-xl shadow-md ring-4 ring-brand-soft/30 overflow-hidden shrink-0">
                <img
                  src={
                    avatarUrl ||
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80"
                  }
                  alt={name || "Resident Avatar"}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-brand-army hover:bg-brand-armyDark text-white flex items-center justify-center shadow-md ring-2 ring-surface transition cursor-pointer"
                title="Change Photo"
              >
                {isUploading ? (
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-3 h-3" />
                )}
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-paper-black300 dark:text-white">{name || "Resident"}</h3>
              <p className="text-xs text-paper-grey200 font-mono">{email}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-mono font-bold text-brand-army dark:text-brand-soft hover:underline block"
              >
                {avatarUrl ? "Change Profile Photo" : "Upload Profile Photo"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-bold focus:outline-none focus:border-brand-army"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                Registered Email (Read-Only)
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full bg-canvas/40 dark:bg-[#121D16]/40 border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-grey200 font-mono font-bold cursor-not-allowed opacity-80"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                Flat / Unit Number
              </label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                <input
                  type="text"
                  value={flatNumber}
                  onChange={(e) => setFlatNumber(e.target.value)}
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono font-bold focus:outline-none focus:border-brand-army"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono font-bold focus:outline-none focus:border-brand-army"
                />
              </div>
            </div>
          </div>

          {/* Gender Selector */}
          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
              Gender Information
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGender(g.value)}
                  className={`p-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    gender === g.value
                      ? "bg-brand-army text-white border-brand-army shadow-sm"
                      : "bg-canvas dark:bg-[#121D16] border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
                  }`}
                >
                  <span>{g.icon}</span>
                  <span className="text-[11px]">{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center gap-2 transition shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Danger Zone: Delete Account Card */}
      <div className="p-6 rounded-4xl border border-paper-red/30 bg-paper-softRed/20 dark:bg-[#281615]/30 shadow-card space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-paper-softRed dark:bg-[#3B1C1B] flex items-center justify-center text-paper-red">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-paper-red">Danger Zone: Permanent Account Deletion</h3>
            <p className="text-xs text-paper-grey200 font-medium">
              Once deleted, your profile, raised complaints, and all verification records will be permanently erased.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs text-paper-grey200 font-medium">
            This action cannot be undone. You will be logged out and your flat registration will be freed.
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
                Permanently Delete Account?
              </h2>
              <p className="text-xs text-paper-grey200 max-w-sm mx-auto font-medium">
                Are you sure you want to delete account <strong className="text-paper-black300 dark:text-white">{email}</strong>? All your maintenance requests, feedback ratings, and account history will be permanently deleted from the database.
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
