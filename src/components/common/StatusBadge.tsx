import React from "react";
import { ComplaintStatus, Priority } from "@/types";
import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, AlertCircle, AlertTriangle, Flame } from "lucide-react";

interface StatusBadgeProps {
  status?: ComplaintStatus;
  priority?: Priority;
  isOverdue?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function StatusBadge({ status, priority, isOverdue, size = "md", className }: StatusBadgeProps) {
  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-[11px]",
    md: "px-3 py-1 text-xs",
    lg: "px-3.5 py-1.5 text-sm",
  };

  if (isOverdue) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 font-semibold rounded-full border font-mono tracking-tight shadow-sm",
          "bg-paper-softRed text-paper-red border-paper-red/30 animate-pulse",
          sizeClasses[size],
          className
        )}
      >
        <Flame className="w-3.5 h-3.5 text-paper-red" />
        Overdue SLA
      </span>
    );
  }

  if (status) {
    switch (status) {
      case "RESOLVED":
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-semibold rounded-full border font-mono",
              "bg-paper-softGreen text-brand-army border-brand-soft/60",
              sizeClasses[size],
              className
            )}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-army" />
            Resolved
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-semibold rounded-full border font-mono",
              "bg-[#FDF7EE] text-paper-beige300 border-paper-beige200",
              sizeClasses[size],
              className
            )}
          >
            <Clock className="w-3.5 h-3.5 text-paper-beige300" />
            In Progress
          </span>
        );
      case "OPEN":
      default:
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-semibold rounded-full border font-mono",
              "bg-[#F0F6F7] text-brand-dark border-paper-tosca",
              sizeClasses[size],
              className
            )}
          >
            <AlertCircle className="w-3.5 h-3.5 text-brand-dark" />
            Open
          </span>
        );
    }
  }

  if (priority) {
    switch (priority) {
      case "HIGH":
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-semibold rounded-full border font-mono uppercase tracking-wider",
              "bg-paper-softRed text-paper-red border-paper-red/30",
              sizeClasses[size],
              className
            )}
          >
            <AlertTriangle className="w-3 h-3 text-paper-red" />
            High
          </span>
        );
      case "MEDIUM":
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-semibold rounded-full border font-mono uppercase tracking-wider",
              "bg-[#FDF7EE] text-paper-beige300 border-paper-beige200",
              sizeClasses[size],
              className
            )}
          >
            Med
          </span>
        );
      case "LOW":
      default:
        return (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-semibold rounded-full border font-mono uppercase tracking-wider",
              "bg-surface text-paper-grey200 border-[#E0DED7]",
              sizeClasses[size],
              className
            )}
          >
            Low
          </span>
        );
    }
  }

  return null;
}
