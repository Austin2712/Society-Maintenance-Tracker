"use client";

import React, { useState, useEffect, useRef } from "react";
import { UserSession } from "@/types";
import {
  User,
  Mail,
  Building,
  Phone,
  Shield,
  UserCheck,
  LogOut,
  X,
  Save,
  CheckCircle2,
  Calendar,
  Sparkles,
  KeyRound,
  Lock,
  Camera,
  Upload,
  UserCircle2,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface ProfilePopoverProps {
  user: UserSession | null;
  onClose: () => void;
}

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male", icon: "👨" },
  { value: "FEMALE", label: "Female", icon: "👩" },
  { value: "OTHER", label: "Other", icon: "🧑" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say", icon: "🔒" },
];

export function ProfilePopover({ user, onClose }: ProfilePopoverProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileData, setProfileData] = useState<any>(null);
  const [name, setName] = useState(user?.name || "");
  const [flatNumber, setFlatNumber] = useState(user?.flatNumber || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [gender, setGender] = useState(user?.gender || "PREFER_NOT_TO_SAY");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isAdmin = user?.role === "ADMIN";
  const userAdminId = profileData?.adminId || user?.adminId || (isAdmin ? "ADM-CIVIC-101" : null);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setProfileData(data.user);
          setName(data.user.name || "");
          setFlatNumber(data.user.flatNumber || "");
          setPhone(data.user.phone || "");
          setGender(data.user.gender || "PREFER_NOT_TO_SAY");
          setAvatarUrl(data.user.avatarUrl || "");
        }
      })
      .catch(() => {});
  }, []);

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
        setIsEditing(true);
        toast.success("Photo uploaded! Click 'Save Profile' to apply changes.");
      } else {
        toast.error(data.error || "Upload failed. Please try a different image.");
      }
    } catch (err) {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    setAvatarUrl("");
    setIsEditing(true);
    toast.info("Profile picture removed. Click 'Save Profile' to confirm.");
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
        toast.success("Profile picture & personal details updated successfully!");
        setIsEditing(false);
        router.refresh();
      } else {
        toast.error(data.error || "Failed to update profile");
      }
    } catch (e) {
      toast.error("Network error. Could not save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out successfully");
      window.location.href = "/login";
    } catch (e) {
      toast.error("Logout failed");
    }
  };

  const defaultAvatar = isAdmin
    ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
    : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface dark:bg-[#19251D] border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-in zoom-in-95 relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white hover:bg-canvas transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Hidden File Input for Avatar Upload */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleAvatarFileSelect}
          accept="image/*"
          className="hidden"
        />

        {/* User Profile Header Card with Upload Trigger */}
        <div className="flex items-center gap-4 pt-1">
          <div className="relative group shrink-0">
            <div className="w-20 h-20 rounded-3xl bg-brand-army text-white flex items-center justify-center font-extrabold text-xl shadow-md ring-4 ring-brand-soft/30 overflow-hidden">
              <img
                src={avatarUrl || defaultAvatar}
                alt={name || "User Avatar"}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Camera Overlay Badge */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-brand-army hover:bg-brand-armyDark text-white flex items-center justify-center shadow-md ring-2 ring-surface transition cursor-pointer"
              title="Upload new profile picture"
            >
              {isUploading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-base text-paper-black300 dark:text-white truncate">
                {name || user?.name || "CivicSync User"}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                  isAdmin
                    ? "bg-[#FDF7EE] dark:bg-[#251F14] text-paper-beige300 dark:text-[#E5D5B8] border border-paper-beige200 dark:border-[#594828]"
                    : "bg-[#E6EFEA] text-brand-army dark:bg-[#223329] dark:text-[#A4C8A6] border border-brand-soft/60"
                }`}
              >
                {user?.role || "RESIDENT"}
              </span>
            </div>
            <p className="text-xs text-paper-grey200 font-mono truncate">{user?.email}</p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-mono font-bold text-brand-army dark:text-brand-soft hover:underline flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>{avatarUrl ? "Change Photo" : "Upload Photo"}</span>
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-[11px] font-mono font-bold text-paper-red hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Activity & Stats Bar */}
        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-canvas/60 dark:bg-[#213127] border border-[#D5DFD7] dark:border-[#2D4335]">
          <div className="text-center">
            <span className="text-[10px] font-mono uppercase text-paper-grey200 font-bold block">
              {isAdmin ? "Unique Admin ID" : "Assigned Flat #"}
            </span>
            <span className="text-sm font-extrabold text-paper-black300 dark:text-white font-mono mt-0.5 block truncate">
              {isAdmin ? userAdminId : (flatNumber || "A-402")}
            </span>
          </div>

          <div className="text-center border-l border-[#D5DFD7] dark:border-[#2D4335]">
            <span className="text-[10px] font-mono uppercase text-paper-grey200 font-bold block">
              {isAdmin ? "Notices Published" : "Tickets Logged"}
            </span>
            <span className="text-sm font-extrabold text-paper-black300 dark:text-white font-sans mt-0.5 block">
              {profileData?._count?.complaints ?? (isAdmin ? "12 Items" : "4 Active")}
            </span>
          </div>
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-paper-grey200 font-bold mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setIsEditing(true);
                  }}
                  className="w-full bg-canvas/60 dark:bg-[#213127] border border-[#D5DFD7] dark:border-[#2D4335] rounded-full pl-10 pr-3 py-2 text-xs text-paper-black300 dark:text-white font-bold focus:outline-none focus:border-brand-army"
                />
              </div>
            </div>

            {/* Gender Selection Selector */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                Gender Information
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {GENDER_OPTIONS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => {
                      setGender(g.value);
                      setIsEditing(true);
                    }}
                    className={`p-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                      gender === g.value
                        ? "bg-brand-army text-white border-brand-army shadow-sm"
                        : "bg-canvas dark:bg-[#213127] border-[#D5DFD7] dark:border-[#2D4335] text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
                    }`}
                  >
                    <span>{g.icon}</span>
                    <span className="text-[11px]">{g.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono uppercase text-paper-grey200 font-bold mb-1">
                  {isAdmin ? "Admin Office" : "Flat / Unit"}
                </label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                  <input
                    type="text"
                    value={flatNumber}
                    onChange={(e) => {
                      setFlatNumber(e.target.value);
                      setIsEditing(true);
                    }}
                    placeholder={isAdmin ? "Mgmt Office" : "A-402"}
                    className="w-full bg-canvas/60 dark:bg-[#213127] border border-[#D5DFD7] dark:border-[#2D4335] rounded-full pl-10 pr-3 py-2 text-xs text-paper-black300 dark:text-white font-mono font-bold focus:outline-none focus:border-brand-army"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-paper-grey200 font-bold mb-1">
                  Contact Phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setIsEditing(true);
                    }}
                    placeholder="+1 (555) 0192"
                    className="w-full bg-canvas/60 dark:bg-[#213127] border border-[#D5DFD7] dark:border-[#2D4335] rounded-full pl-10 pr-3 py-2 text-xs text-paper-black300 dark:text-white font-mono font-bold focus:outline-none focus:border-brand-army"
                  />
                </div>
              </div>
            </div>
          </div>

          {isEditing && (
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="w-full py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm animate-in fade-in"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Saving Updates..." : "Save Profile Details"}</span>
            </button>
          )}
        </form>

        {/* Authenticated Security Status & Sign Out */}
        <div className="pt-3 border-t border-[#D5DFD7] dark:border-[#283C2F] space-y-2">
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] text-xs">
            <div className="flex items-center gap-2 text-paper-grey200 font-medium">
              <Lock className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" />
              <span>Active Session:</span>
            </div>
            <span className="font-mono font-bold text-brand-army dark:text-brand-soft">
              {isAdmin ? `Admin (${userAdminId})` : `Resident (${flatNumber || "A-402"})`}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-2xl border border-paper-red/30 bg-paper-softRed dark:bg-[#281615] text-xs font-bold text-paper-red hover:bg-paper-red hover:text-white transition shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of CivicSync</span>
          </button>
        </div>
      </div>
    </div>
  );
}
