"use client";

import React, { useState } from "react";
import { X, Send, Pin, Mail } from "lucide-react";
import { toast } from "sonner";

interface NoticeComposerModalProps {
  onClose: () => void;
  onCreated: () => void;
}

export function NoticeComposerModal({ onClose, onCreated }: NoticeComposerModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [broadcastEmail, setBroadcastEmail] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Please enter a notice title and content");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          isPinned,
          broadcastEmail,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(
          isPinned
            ? "Important Notice posted & email broadcast queued!"
            : "Notice published successfully"
        );
        onCreated();
        onClose();
      } else {
        toast.error(data.error || "Failed to publish notice");
      }
    } catch (error) {
      toast.error("Failed to connect to server");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface border border-[#D5DFD7] dark:border-[#283C2F] rounded-4xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#D5DFD7] dark:border-[#283C2F] pb-3">
          <h3 className="font-bold text-paper-black300 dark:text-white text-base">Publish Community Notice</h3>
          <button onClick={onClose} className="p-1.5 rounded-full text-paper-grey200 hover:text-paper-black300 dark:hover:text-white hover:bg-canvas">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
              Notice Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual General Body Meeting (AGM) Scheduled"
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-full px-4 py-2.5 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-bold placeholder-paper-grey200"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-paper-grey200 font-bold mb-1.5">
              Notice Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Provide complete notice details, agenda items, timings, and instructions for all residents..."
              rows={4}
              className="w-full bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] rounded-2xl p-3 text-xs text-paper-black300 dark:text-white focus:outline-none focus:border-brand-army font-medium placeholder-paper-grey200"
              required
            />
          </div>

          {/* Settings Checklist */}
          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2.5 text-xs text-paper-black300 dark:text-white font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-[#D5DFD7] text-brand-army focus:ring-0 w-4 h-4 cursor-pointer"
              />
              <span className="flex items-center gap-1">
                <Pin className="w-3.5 h-3.5 text-paper-beige300" />
                Pin to top with highlighted gold priority styling
              </span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-paper-black300 dark:text-white font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={broadcastEmail}
                onChange={(e) => setBroadcastEmail(e.target.checked)}
                className="rounded border-[#D5DFD7] text-brand-army focus:ring-0 w-4 h-4 cursor-pointer"
              />
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" />
                Trigger automated email broadcast to all resident emails
              </span>
            </label>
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
              {isSubmitting ? "Publishing..." : "Broadcast Notice"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
