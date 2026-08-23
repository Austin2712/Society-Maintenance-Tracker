"use client";

import React, { useState, useCallback } from "react";
import imageCompression from "browser-image-compression";
import { UploadCloud, Image as ImageIcon, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface PhotoUploaderProps {
  onUploaded: (url: string) => void;
  onClear: () => void;
  previewUrl?: string | null;
}

export function PhotoUploader({ onUploaded, onClear, previewUrl }: PhotoUploaderProps) {
  const [isCompressing, setIsCompressing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(previewUrl || null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file (JPG, PNG, WebP)");
        return;
      }

      try {
        setIsCompressing(true);
        const options = {
          maxSizeMB: 0.8,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
        };

        const compressedFile = await imageCompression(file, options);
        const preview = URL.createObjectURL(compressedFile);
        setLocalPreview(preview);
        setIsCompressing(false);

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", compressedFile, compressedFile.name);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.url) {
          onUploaded(data.url);
          toast.success("Photo compressed & uploaded");
        } else {
          onUploaded(preview);
          toast.info("Using compressed preview image");
        }
      } catch (err) {
        console.error("Image processing error:", err);
        toast.error("Failed to process image");
      } finally {
        setIsCompressing(false);
        setIsUploading(false);
      }
    },
    [onUploaded]
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    setLocalPreview(null);
    onClear();
  };

  return (
    <div className="space-y-3">
      {localPreview ? (
        <div className="relative group rounded-3xl overflow-hidden border border-[#E0DED7] bg-canvas max-h-60 flex items-center justify-center shadow-card">
          <img
            src={localPreview}
            alt="Uploaded preview"
            className="max-h-60 w-full object-contain rounded-3xl"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-paper-black300/80 text-white hover:bg-paper-black300 transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-surface/90 border border-[#E0DED7] text-[11px] font-mono font-bold text-brand-army shadow-sm">
            ✓ Ready to attach
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="relative border-2 border-dashed border-[#E0DED7] hover:border-brand-army/60 rounded-3xl p-6 transition-all text-center bg-canvas/30 group cursor-pointer"
        >
          <input
            type="file"
            accept="image/*"
            onChange={onChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isCompressing || isUploading}
          />

          <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-surface border border-[#E0DED7] flex items-center justify-center text-brand-army shadow-sm group-hover:scale-105 transition-transform">
              {isCompressing || isUploading ? (
                <Loader2 className="w-6 h-6 animate-spin text-brand-army" />
              ) : (
                <UploadCloud className="w-6 h-6" />
              )}
            </div>

            <div>
              <p className="text-xs font-bold text-paper-black300">
                {isCompressing
                  ? "Compressing image on client..."
                  : isUploading
                  ? "Uploading to storage CDN..."
                  : "Click or drag photo evidence here"}
              </p>
              <p className="text-[11px] text-paper-grey200 font-mono mt-0.5">
                Auto-compressed to &lt;800KB &bull; Supports JPG, PNG, WebP
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
