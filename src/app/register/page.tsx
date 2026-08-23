"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/common/Logo";
import {
  User,
  Lock,
  Mail,
  Building,
  Phone,
  ArrowRight,
  Shield,
  UserCheck,
  KeyRound,
  Camera,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male", icon: "👨" },
  { value: "FEMALE", label: "Female", icon: "👩" },
  { value: "OTHER", label: "Other", icon: "🧑" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say", icon: "🔒" },
];

export default function RegisterPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [flatNumber, setFlatNumber] = useState("");
  const [adminId, setAdminId] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("PREFER_NOT_TO_SAY");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [role, setRole] = useState<"RESIDENT" | "ADMIN">("RESIDENT");
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
        toast.success("Profile photo uploaded!");
      } else {
        toast.error(data.error || "Upload failed. Please try again.");
      }
    } catch (err) {
      toast.error("Failed to upload photo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          flatNumber: role === "RESIDENT" ? flatNumber.trim() : (flatNumber.trim() || "Management Office"),
          adminId: role === "ADMIN" ? (adminId.trim() || undefined) : undefined,
          phone: phone.trim() || undefined,
          avatarUrl: avatarUrl || undefined,
          gender,
          role,
        }),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        toast.success(`Account created! Welcome to CivicSync, ${data.user.name}`, {
          description: `Security registration email sent to ${data.user.email}`,
          duration: 6000,
        });
        router.push(data.user.role === "ADMIN" ? "/admin" : "/resident");
        router.refresh();
      } else {
        toast.error(data.error || "Registration failed. Please check the provided details.");
      }
    } catch (error) {
      toast.error("Failed to connect to CivicSync registration server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 space-y-6 animate-in fade-in">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-1">
          <Logo size="lg" />
        </div>
        <h1 className="text-2xl font-bold text-paper-black300 dark:text-white">Register on CivicSync</h1>
        <p className="text-xs text-paper-grey200 font-medium">Join the Smart Residential Management Network</p>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-4"
      >
        {/* Role Selection Tabs */}
        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
            Select Account Role
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("RESIDENT")}
              className={`p-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                role === "RESIDENT"
                  ? "bg-brand-army text-white border-brand-army shadow-sm"
                  : "bg-canvas dark:bg-[#121D16] border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Resident Portal</span>
            </button>
            <button
              type="button"
              onClick={() => setRole("ADMIN")}
              className={`p-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                role === "ADMIN"
                  ? "bg-brand-army text-white border-brand-army shadow-sm"
                  : "bg-canvas dark:bg-[#121D16] border-[#D5DFD7] dark:border-[#283C2F] text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Committee Admin</span>
            </button>
          </div>
        </div>

        {/* Profile Picture Upload Field */}
        <div className="flex items-center gap-4 p-3 rounded-2xl bg-canvas/60 dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F]">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarFileSelect}
            accept="image/*"
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-14 h-14 rounded-2xl bg-brand-army/10 dark:bg-brand-army/20 border border-brand-army/30 flex items-center justify-center text-brand-army dark:text-brand-soft overflow-hidden cursor-pointer shrink-0 hover:scale-105 transition shadow-sm"
            title="Upload profile picture"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : isUploading ? (
              <div className="w-4 h-4 border-2 border-brand-army border-t-transparent rounded-full animate-spin" />
            ) : (
              <Camera className="w-5 h-5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-paper-black300 dark:text-white">Profile Photo (Optional)</div>
            <p className="text-[11px] text-paper-grey200 font-medium">JPG, PNG or WebP under 5MB</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[11px] font-mono font-bold text-brand-army dark:text-brand-soft hover:underline mt-0.5"
            >
              {avatarUrl ? "Replace Photo" : "Upload Picture"}
            </button>
          </div>
        </div>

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
              placeholder={role === "ADMIN" ? "e.g. Robert Fox (Facility Lead)" : "e.g. Eleanor Vance"}
              required
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
            />
          </div>
        </div>

        {/* Gender Selection */}
        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
            Gender
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {GENDER_OPTIONS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setGender(g.value)}
                className={`p-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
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

        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. resident@society.com"
              required
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
              minLength={6}
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
            />
          </div>
        </div>

        {role === "ADMIN" ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                Admin ID (Optional)
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                <input
                  type="text"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Auto-generated if empty"
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono focus:outline-none focus:border-brand-army placeholder-paper-grey200"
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
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono focus:outline-none focus:border-brand-army placeholder-paper-grey200"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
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
                  placeholder="A-402"
                  required
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono focus:outline-none focus:border-brand-army placeholder-paper-grey200"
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
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white font-mono focus:outline-none focus:border-brand-army placeholder-paper-grey200"
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || isUploading}
          className="w-full py-3 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm disabled:opacity-50 mt-2"
        >
          <span>{isLoading ? "Creating Account..." : `Complete ${role === "ADMIN" ? "Admin" : "Resident"} Registration`}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="text-center text-xs text-paper-grey200 pt-2 font-medium">
          Already registered?{" "}
          <Link href="/login" className="text-brand-army dark:text-brand-soft font-bold hover:underline">
            Sign in here
          </Link>
        </div>
      </form>
    </div>
  );
}
