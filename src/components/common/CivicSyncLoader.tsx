"use client";

import React from "react";

interface CivicSyncLoaderProps {
  size?: "sm" | "md" | "lg" | "fullscreen";
  text?: string;
  className?: string;
}

export function CivicSyncLoader({
  size = "md",
  text = "Loading CivicSync...",
  className = "",
}: CivicSyncLoaderProps) {
  const isFullscreen = size === "fullscreen";

  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-16 h-16",
    lg: "w-24 h-24",
    fullscreen: "w-20 h-20",
  };

  const imageSizes = {
    sm: "w-6 h-6",
    md: "w-10 h-10",
    lg: "w-16 h-16",
    fullscreen: "w-12 h-12",
  };

  const containerContent = (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      {/* Animated Concentric Rings Container with Logo */}
      <div className="relative flex items-center justify-center">
        {/* Outer Rotating Pastel Sage/Mint Pulse Ring */}
        <div
          className={`absolute -inset-3 rounded-3xl border-2 border-brand-soft/50 dark:border-brand-soft/30 animate-spin`}
          style={{ animationDuration: "6s" }}
        />

        {/* Middle Pulsing Botanical Green Ring */}
        <div
          className={`absolute -inset-1.5 rounded-2xl border-2 border-dashed border-brand-army/60 dark:border-brand-soft/60 animate-spin`}
          style={{ animationDuration: "3s", animationDirection: "reverse" }}
        />

        {/* Center Logo Card with Soft Shadow & Ambient Breathing Glow */}
        <div
          className={`${sizeClasses[size]} rounded-2xl bg-surface border border-border shadow-lg shadow-brand-army/10 dark:shadow-black/50 flex items-center justify-center p-2 relative z-10 animate-pulse`}
          style={{ animationDuration: "2s" }}
        >
          <img
            src="/civicsync-logo.jpg"
            alt="CivicSync Loading"
            className={`${imageSizes[size]} object-contain rounded-xl`}
          />
        </div>
      </div>

      {/* Loading Caption */}
      {text && (
        <div className="flex flex-col items-center gap-1.5 mt-1">
          <span className="text-xs font-extrabold tracking-tight text-paper-black300 flex items-center gap-1">
            <span>Civic</span>
            <span className="text-brand-army dark:text-brand-soft">Sync</span>
          </span>

          <div className="flex items-center gap-1 text-[11px] font-mono text-paper-grey200 font-semibold">
            <span>{text}</span>
            <span className="flex space-x-0.5 ml-0.5">
              <span className="w-1 h-1 rounded-full bg-brand-army dark:bg-brand-soft animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1 h-1 rounded-full bg-brand-army dark:bg-brand-soft animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1 h-1 rounded-full bg-brand-army dark:bg-brand-soft animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          </div>
        </div>
      )}
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-canvas/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="p-8 rounded-4xl bg-surface border border-border shadow-2xl">
          {containerContent}
        </div>
      </div>
    );
  }

  return containerContent;
}
