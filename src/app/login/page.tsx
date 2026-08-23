"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/common/Logo";
import {
  Shield,
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  KeyRound,
  Building,
  CheckCircle2,
  AlertTriangle,
  Info,
  Key,
  X,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  Inbox,
} from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPortal = searchParams.get("portal") === "admin" ? "ADMIN" : "RESIDENT";

  const [activeTab, setActiveTab] = useState<"RESIDENT" | "ADMIN">(initialPortal);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Verification Step States
  const [step, setStep] = useState<"CREDENTIALS" | "VERIFY_CODE">("CREDENTIALS");
  const [pendingEmail, setPendingEmail] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Forgot password modal states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const portal = searchParams.get("portal");
    if (portal === "admin") {
      setActiveTab("ADMIN");
    } else if (portal === "resident") {
      setActiveTab("RESIDENT");
    }

    const denied = searchParams.get("denied");
    if (denied === "admin_portal") {
      toast.error("Access Restricted: Resident accounts cannot enter the Admin Console.");
    }

    const error = searchParams.get("error");
    if (error === "invalid_or_expired_token") {
      toast.error("Verification link has expired or is invalid. Please sign in again.");
    }
  }, [searchParams]);

  useEffect(() => {
    let timer: any;
    if (resendCooldown > 0) {
      timer = setInterval(() => setResendCooldown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Step 1: Submit Credentials & Request Verification Email
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (res.ok && data.requiresVerification) {
        setPendingEmail(data.email);
        setMaskedEmail(data.maskedEmail);
        setVerificationToken(data.token);
        setStep("VERIFY_CODE");
        setResendCooldown(30);
        toast.success(`Verification code dispatched to ${data.maskedEmail}!`, {
          description: "Check your email for the 6-digit code or magic verification link.",
          duration: 6000,
        });

        // Focus first OTP input
        setTimeout(() => otpInputsRef.current[0]?.focus(), 100);
      } else {
        toast.error(data.error || "Authentication failed. Please check your credentials.");
      }
    } catch (error) {
      toast.error("Connection error. Failed to reach CivicSync authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Handle OTP input changes with auto-advance and paste support
  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // User pasted full code
      const pasted = value.replace(/\D/g, "").slice(0, 6).split("");
      const newDigits = [...otpDigits];
      pasted.forEach((d, i) => {
        if (i < 6) newDigits[i] = d;
      });
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      otpInputsRef.current[nextIndex]?.focus();
      return;
    }

    const cleanChar = value.replace(/\D/g, "");
    const newDigits = [...otpDigits];
    newDigits[index] = cleanChar;
    setOtpDigits(newDigits);

    if (cleanChar && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  // Step 3: Verify 6-digit OTP Code
  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = otpDigits.join("");
    if (fullCode.length < 6) {
      toast.error("Please enter the complete 6-digit code");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: pendingEmail,
          code: fullCode,
          token: verificationToken,
        }),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        toast.success(`Identity Verified! Welcome, ${data.user.name}`, {
          description: `Logged in as ${data.user.role}`,
          duration: 3000,
        });

        const targetUrl = data.portal || (data.user.role === "ADMIN" ? "/admin" : "/resident");
        setTimeout(() => {
          window.location.replace(targetUrl);
        }, 150);
      } else {
        toast.error(data.error || "Verification failed. Invalid code.");
      }
    } catch (err) {
      toast.error("Error verifying login code");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (res.ok && data.requiresVerification) {
        setVerificationToken(data.token);
        setResendCooldown(45);
        toast.success("A fresh 6-digit verification code was dispatched to your email!");
      } else {
        toast.error("Failed to resend code.");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsResetting(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: resetIdentifier.trim(),
          newPassword: newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        toast.success("Password updated successfully!", {
          description: `Signed in as ${data.user.name}`,
        });
        const targetUrl = data.user.role === "ADMIN" ? "/admin" : "/resident";
        setTimeout(() => {
          window.location.replace(targetUrl);
        }, 150);
      } else {
        toast.error(data.error || "Failed to reset password.");
      }
    } catch (err) {
      toast.error("Error resetting password.");
    } finally {
      setIsResetting(false);
    }
  };

  const handleDemoFill = (type: "ADMIN" | "RESIDENT") => {
    if (type === "ADMIN") {
      setActiveTab("ADMIN");
      setIdentifier("admin@society.com");
      setPassword("admin123");
      toast.info("Admin Demo credentials loaded (admin@society.com / admin123). Click 'Sign In' to receive OTP code.");
    } else {
      setActiveTab("RESIDENT");
      setIdentifier("resident@society.com");
      setPassword("resident123");
      toast.info("Resident Demo credentials loaded (resident@society.com / resident123). Click 'Sign In' to receive OTP code.");
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 space-y-6 animate-in fade-in">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-1">
          <Logo size="lg" />
        </div>
        <h1 className="text-2xl font-bold text-paper-black300 dark:text-white">
          Sign In to CivicSync
        </h1>
        <p className="text-xs text-paper-grey200 font-medium">
          Smart Community & Facility Management Platform
        </p>
      </div>

      {step === "CREDENTIALS" ? (
        <>
          {/* Role Selection Tabs */}
          <div className="bg-surface p-1.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] grid grid-cols-2 gap-1 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setActiveTab("RESIDENT");
              }}
              className={`py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition ${
                activeTab === "RESIDENT"
                  ? "bg-brand-army text-white shadow-sm"
                  : "text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Resident Portal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("ADMIN");
              }}
              className={`py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition ${
                activeTab === "ADMIN"
                  ? "bg-brand-army text-white shadow-sm"
                  : "text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Admin Console</span>
            </button>
          </div>

          {/* Demo Persona Quick-Fill Banner */}
          <div className="p-4 rounded-3xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase text-paper-grey200 font-bold tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" /> 1-Click Quick Fill
              </span>
              <span className="text-[10px] font-mono text-paper-grey200">Pre-Configured Demos</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoFill("RESIDENT")}
                className="p-2.5 rounded-2xl border bg-canvas dark:bg-[#121D16] border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white text-xs font-bold flex flex-col items-center justify-center gap-0.5 hover:border-brand-army transition"
              >
                <div className="flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" />
                  <span>Resident (Alexander)</span>
                </div>
                <span className="text-[10px] font-mono text-paper-grey200 font-normal">resident@society.com</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoFill("ADMIN")}
                className="p-2.5 rounded-2xl border bg-canvas dark:bg-[#121D16] border-[#D5DFD7] dark:border-[#283C2F] text-paper-black300 dark:text-white text-xs font-bold flex flex-col items-center justify-center gap-0.5 hover:border-brand-army transition"
              >
                <div className="flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-paper-beige300" />
                  <span>Admin (Marcus)</span>
                </div>
                <span className="text-[10px] font-mono text-paper-grey200 font-normal">admin@society.com</span>
              </button>
            </div>
          </div>

          {/* Main Credentials Form */}
          <form
            onSubmit={handleCredentialsSubmit}
            className="p-6 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#D5DFD7] dark:border-[#283C2F]">
              <h2 className="text-sm font-bold text-paper-black300 dark:text-white flex items-center gap-2">
                {activeTab === "ADMIN" ? (
                  <>
                    <Shield className="w-4 h-4 text-paper-beige300" />
                    <span>Committee Admin Sign In</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 text-brand-army dark:text-brand-soft" />
                    <span>Resident Portal Sign In</span>
                  </>
                )}
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-canvas dark:bg-[#121D16] text-paper-grey200 border border-[#D5DFD7] dark:border-[#283C2F]">
                {activeTab}
              </span>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
                {activeTab === "ADMIN" ? "Unique Admin ID or Email Address" : "Registered Email or Flat Number"}
              </label>
              <div className="relative">
                {activeTab === "ADMIN" ? (
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                ) : (
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                )}
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    activeTab === "ADMIN"
                      ? "e.g. ADM-CIVIC-101 or admin@society.com"
                      : "e.g. yourname@gmail.com or A-402"
                  }
                  required
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase text-paper-grey200 font-bold">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetIdentifier(identifier || "");
                    setShowForgotModal(true);
                  }}
                  className="text-[11px] font-mono font-bold text-brand-army dark:text-brand-soft hover:underline"
                >
                  Forgot / Reset?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-paper-grey200" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full pl-10 pr-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
                />
              </div>
            </div>

            {/* Email Verification Banner */}
            <div className="p-3 rounded-2xl bg-[#E6EFEA] dark:bg-[#1E2E25] border border-brand-soft/60 text-brand-army dark:text-brand-soft flex items-start gap-2.5 text-[11px] font-medium">
              <Mail className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Mandatory Email Verification:</strong> A 6-digit OTP code and 1-click verification link will be sent to your registered inbox to complete sign-in.
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm disabled:opacity-50 mt-1"
            >
              <span>{isLoading ? "Sending Verification Code..." : "Continue with Email Verification"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="text-center text-xs text-paper-grey200 pt-2 font-medium">
              Need a new society account?{" "}
              <Link href="/register" className="text-brand-army dark:text-brand-soft font-bold hover:underline">
                Register your flat
              </Link>
            </div>
          </form>
        </>
      ) : (
        /* Step 2: 6-Digit Email Verification Code Input Screen */
        <div className="p-6 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-5 animate-in fade-in zoom-in-95">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#E6EFEA] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-paper-black300 dark:text-white">
              Enter Verification Code
            </h2>
            <p className="text-xs text-paper-grey200 max-w-xs mx-auto">
              We sent a 6-digit code to <strong className="text-paper-black300 dark:text-white font-mono">{maskedEmail}</strong>.
            </p>
          </div>

          <form onSubmit={handleVerifySubmit} className="space-y-5">
            {/* 6-Digit Interactive OTP Grid */}
            <div className="flex items-center justify-center gap-2 sm:gap-2.5">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => { otpInputsRef.current[idx] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-mono font-extrabold bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army focus:ring-2 focus:ring-brand-army/20 transition shadow-inner"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isVerifying || otpDigits.join("").length < 6}
              className="w-full py-3 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm disabled:opacity-50"
            >
              <span>{isVerifying ? "Verifying Token..." : "Verify & Sign In"}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>

            {/* Resend Code & Back actions */}
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#D5DFD7] dark:border-[#283C2F]">
              <button
                type="button"
                onClick={() => setStep("CREDENTIALS")}
                className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white flex items-center gap-1 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendCooldown > 0 || isLoading}
                className="text-brand-army dark:text-brand-soft font-bold hover:underline disabled:opacity-50 flex items-center gap-1 font-mono"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`} />
                <span>
                  {resendCooldown > 0
                    ? `Resend Code in ${resendCooldown}s`
                    : "Resend Code"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Forgot / Reset Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface dark:bg-[#19251D] border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 relative">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-paper-black300 dark:text-white flex items-center gap-2">
                <Key className="w-4 h-4 text-brand-army dark:text-brand-soft" />
                <span>Reset Account Password</span>
              </h3>
              <p className="text-xs text-paper-grey200 font-medium">
                Enter your registered email and choose a new password.
              </p>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                  Registered Email or Flat #
                </label>
                <input
                  type="text"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="e.g. resident@society.com"
                  required
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-medium focus:outline-none focus:border-brand-army"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                  New Password (min 6 chars)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-3.5 py-2 text-xs text-paper-black300 dark:text-white font-medium focus:outline-none focus:border-brand-army"
                />
              </div>

              <button
                type="submit"
                disabled={isResetting}
                className="w-full py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm disabled:opacity-50 mt-2"
              >
                <span>{isResetting ? "Updating Password..." : "Update Password & Sign In"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
