import React from "react";
import { CivicSyncLoader } from "@/components/common/CivicSyncLoader";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8">
      <CivicSyncLoader size="lg" text="Connecting to CivicSync Hub..." />
    </div>
  );
}
