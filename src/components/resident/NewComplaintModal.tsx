"use client";

import React, { useState } from "react";
import { CATEGORIES, Priority } from "@/types";
import { PhotoUploader } from "./PhotoUploader";
import { CategoryGridSelector } from "./CategoryGridSelector";
import { X, Send, PlusCircle } from "lucide-react";
import { toast } from "sonner";

interface NewComplaintModalProps {
  onClose: () => void;
  onCreated: () => void;
}

export function NewComplaintModal({ onClose, onCreated }: NewComplaintModalProps) {
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error("Please fill in both title and description");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title: title.trim(),
          description: description.trim(),
          priority,
          photoUrl: photoUrl || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Maintenance complaint registered! Confirmation email dispatched.");
        onCreated();
        onClose();
      } else {
        toast.error(data.error || "Failed to submit complaint");
      }
    } catch (error) {
      toast.error("Failed to connect to server");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#D5DFD7] dark:border-[#283C2F] pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-brand-army dark:text-brand-soft" />
            <h3 className="font-bold text-paper-black300 dark:text-white text-base">Raise Maintenance Request</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white hover:bg-canvas transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-2">
              Select Category
            </label>
            <CategoryGridSelector
              selectedCategory={category}
              onSelect={(cat) => setCategory(cat)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-mono font-bold"
              >
                <option value="LOW">LOW (Routine)</option>
                <option value="MEDIUM">MEDIUM (Standard)</option>
                <option value="HIGH">HIGH (Urgent / Hazard)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
                Issue Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Master Bedroom AC Leaking"
                className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-bold placeholder-paper-grey200"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
              Detailed Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, location, and symptoms..."
              rows={3}
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl p-3.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
              Site Inspection Photo
            </label>
            <PhotoUploader
              onUploaded={(url) => setPhotoUrl(url)}
              onClear={() => setPhotoUrl(null)}
              previewUrl={photoUrl}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#D5DFD7] dark:border-[#283C2F]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] text-xs text-paper-grey200 hover:text-paper-black300 dark:hover:text-white font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
