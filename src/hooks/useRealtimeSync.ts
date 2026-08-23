"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { RealtimeEventType, RealtimeEventPayload } from "@/lib/realtime";

interface UseRealtimeSyncOptions {
  onSync?: () => void;
  onEvent?: (event: RealtimeEventPayload) => void;
  filterTypes?: (RealtimeEventType | string)[];
  pollingIntervalMs?: number; // fallback polling
  enabled?: boolean;
}

export function useRealtimeSync({
  onSync,
  onEvent,
  filterTypes,
  pollingIntervalMs = 12000,
  enabled = true,
}: UseRealtimeSyncOptions = {}) {
  const onSyncRef = useRef(onSync);
  const onEventRef = useRef(onEvent);
  onSyncRef.current = onSync;
  onEventRef.current = onEvent;

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    let eventSource: EventSource | null = null;
    let fallbackInterval: NodeJS.Timeout | null = null;

    try {
      eventSource = new EventSource("/api/realtime");

      eventSource.onmessage = (event) => {
        try {
          if (!event.data) return;
          const payload: RealtimeEventPayload = JSON.parse(event.data);

          // Handle global Emergency SOS toast alert
          if (payload.type === "emergency:sos") {
            toast.error(
              `🚨 EMERGENCY SOS: ${payload.data?.title || "Urgent incident reported in society!"}`,
              {
                description: payload.data?.description || "Facility and security teams have been dispatched.",
                duration: 10000,
              }
            );
          }

          // Filter matching
          let shouldTrigger = true;
          if (filterTypes && filterTypes.length > 0) {
            shouldTrigger = filterTypes.some((f) => {
              if (f.endsWith("*")) {
                const prefix = f.slice(0, -1);
                return payload.type.startsWith(prefix);
              }
              return f === payload.type;
            });
          }

          if (shouldTrigger) {
            if (onEventRef.current) {
              onEventRef.current(payload);
            }
            if (onSyncRef.current) {
              onSyncRef.current();
            }
          }
        } catch (err) {
          // Ignore keepalive or non-JSON payloads
        }
      };

      eventSource.onerror = () => {
        // SSE error - fallback polling will continue
      };
    } catch (e) {
      console.warn("[useRealtimeSync] Could not establish EventSource:", e);
    }

    // Set up reliable fallback polling
    if (pollingIntervalMs > 0) {
      fallbackInterval = setInterval(() => {
        if (onSyncRef.current) {
          onSyncRef.current();
        }
      }, pollingIntervalMs);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
      if (fallbackInterval) {
        clearInterval(fallbackInterval);
      }
    };
  }, [enabled, pollingIntervalMs, filterTypes]);
}
