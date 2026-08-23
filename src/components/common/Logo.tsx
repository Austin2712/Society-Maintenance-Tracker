import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = false, className = "" }: LogoProps) {
  const sizeMap = {
    sm: "w-8 h-8",
    md: "w-11 h-11",
    lg: "w-14 h-14",
    xl: "w-20 h-20",
  };

  const imagePx = {
    sm: 32,
    md: 44,
    lg: 56,
    xl: 80,
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`relative ${sizeMap[size]} rounded-2xl bg-surface border border-[#D5DFD7] dark:border-[#283C2F] shadow-sm overflow-hidden flex items-center justify-center p-1 shrink-0`}>
        <img
          src="/civicsync-logo.jpg"
          alt="CivicSync Logo"
          className="w-full h-full object-contain rounded-xl"
        />
      </div>

      {showText && (
        <div>
          <span className="font-extrabold text-base tracking-tight block text-paper-black300">
            Civic<span className="text-[#00C288] dark:text-[#00E5A0]">Sync</span>
          </span>
          <span className="text-[10px] font-mono text-paper-grey200 block -mt-0.5 font-semibold">
            Smart Community Platform
          </span>
        </div>
      )}
    </div>
  );
}
