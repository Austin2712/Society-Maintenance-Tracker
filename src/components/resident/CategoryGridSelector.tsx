"use client";

import React from "react";
import { CATEGORIES } from "@/types";
import {
  Wrench,
  Zap,
  Building,
  Droplets,
  Shield,
  Trash2,
  Hammer,
  Trees,
  Bug,
} from "lucide-react";

interface CategoryGridSelectorProps {
  selectedCategory: string;
  onSelect: (category: string) => void;
}

export function CategoryGridSelector({ selectedCategory, onSelect }: CategoryGridSelectorProps) {
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Plumbing":
        return <Droplets className="w-5 h-5 text-brand-army dark:text-brand-soft" />;
      case "Electrical":
        return <Zap className="w-5 h-5 text-paper-beige300" />;
      case "Elevator":
        return <Building className="w-5 h-5 text-brand-dark dark:text-brand-soft" />;
      case "Water Supply":
        return <Droplets className="w-5 h-5 text-brand-army dark:text-brand-soft" />;
      case "Security & Gate":
        return <Shield className="w-5 h-5 text-paper-red" />;
      case "Housekeeping & Waste":
        return <Trash2 className="w-5 h-5 text-brand-dark dark:text-brand-soft" />;
      case "Carpentry & Masonry":
        return <Hammer className="w-5 h-5 text-paper-beige300" />;
      case "Gardening & Landscaping":
        return <Trees className="w-5 h-5 text-brand-army dark:text-brand-soft" />;
      case "Pest Control":
        return <Bug className="w-5 h-5 text-paper-red" />;
      case "General Maintenance":
      default:
        return <Wrench className="w-5 h-5 text-brand-army dark:text-brand-soft" />;
    }
  };

  const getCategoryBg = (cat: string) => {
    switch (cat) {
      case "Electrical":
      case "Carpentry & Masonry":
        return "bg-[#FDF7EE] dark:bg-[#282115] border-paper-beige200 dark:border-[#594828]";
      case "Elevator":
      case "Housekeeping & Waste":
        return "bg-[#F0F6F7] dark:bg-[#1A282A] border-paper-tosca dark:border-[#2F4E52]";
      case "Security & Gate":
      case "Pest Control":
        return "bg-paper-softRed dark:bg-[#2A1716] border-paper-red/30 dark:border-[#5A2523]";
      case "Plumbing":
      case "Water Supply":
      case "Gardening & Landscaping":
      default:
        return "bg-[#E6EFEA] dark:bg-[#1E2E25] border-brand-soft/60 dark:border-[#2E4A3B]";
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={`p-4 rounded-3xl border text-left transition-all flex flex-col justify-between gap-3 ${
              isSelected
                ? "bg-surface border-brand-army shadow-card ring-2 ring-brand-army"
                : "bg-surface border-[#D5DFD7] dark:border-[#283C2F] hover:border-brand-dark/40 shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className={`p-2.5 rounded-2xl border ${getCategoryBg(cat)}`}>
                {getCategoryIcon(cat)}
              </div>
              {isSelected && (
                <span className="w-2.5 h-2.5 rounded-full bg-brand-army" />
              )}
            </div>
            <div>
              <span className="text-xs font-bold text-paper-black300 block line-clamp-1">
                {cat}
              </span>
              <span className="text-[10px] text-paper-grey200 font-mono">
                {isSelected ? "Selected" : "Choose"}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
