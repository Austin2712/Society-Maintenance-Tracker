"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES, Priority } from "@/types";
import { PhotoUploader } from "@/components/resident/PhotoUploader";
import { CategoryGridSelector } from "@/components/resident/CategoryGridSelector";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";

export default function NewComplaintPage() {
  const router = useRouter();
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
        toast.success("Complaint registered! Facility team alerted and confirmation email sent.");
        router.push("/resident/complaints");
        router.refresh();
      } else {
        toast.error(data.error || "Submission failed");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/resident/complaints"
          className="p-2.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-surface hover:bg-canvas text-paper-black300 transition shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-paper-black300 tracking-tight">Raise Maintenance Request</h1>
          <p className="text-xs text-paper-grey200 font-medium">
            Submit an issue with optional compressed photo evidence for rapid facility dispatch.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-4xl border border-[#D5DFD7] dark:border-[#283C2F] bg-surface shadow-card space-y-6">
        {/* Category Grid */}
        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-2.5">
            Select Issue Category
          </label>
          <CategoryGridSelector
            selectedCategory={category}
            onSelect={(cat) => setCategory(cat)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
              Priority Assessment
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-mono font-bold"
            >
              <option value="LOW">LOW (Non-Urgent / Routine)</option>
              <option value="MEDIUM">MEDIUM (Standard Maintenance)</option>
              <option value="HIGH">HIGH (Urgent / Safety Hazard)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
              Issue Short Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master Bedroom Ceiling AC Leaking"
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-bold placeholder-paper-grey200"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1">
            Detailed Issue Description & Location
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please specify exact room location, when the issue started, and any symptoms..."
            rows={3}
            className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl p-3.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-2">
            Site Photo Evidence (Auto-compressed to &lt;800KB)
          </label>
          <PhotoUploader
            onUploaded={(url) => setPhotoUrl(url)}
            onClear={() => setPhotoUrl(null)}
            previewUrl={photoUrl}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D5DFD7] dark:border-[#283C2F]">
          <Link
            href="/resident/complaints"
            className="px-5 py-2.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] text-xs font-bold text-paper-grey200 hover:text-paper-black300 dark:hover:text-white transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? "Submitting..." : "Submit Maintenance Ticket"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
