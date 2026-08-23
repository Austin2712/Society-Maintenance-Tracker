import { EventEmitter } from "events";

export type RealtimeEventType =
  | "complaint:created"
  | "complaint:updated"
  | "complaint:assigned"
  | "complaint:resolved"
  | "notice:created"
  | "notice:updated"
  | "notice:deleted"
  | "emergency:sos"
  | "settings:updated"
  | "profile:updated";

export interface RealtimeEventPayload {
  type: RealtimeEventType;
  data?: any;
  timestamp: string;
}

// Global Event Emitter singleton across Node.js runtime
declare global {
  var __civicSyncRealtimeBus: EventEmitter | undefined;
}

const realtimeBus = global.__civicSyncRealtimeBus || new EventEmitter();
realtimeBus.setMaxListeners(200);

if (process.env.NODE_ENV !== "production") {
  global.__civicSyncRealtimeBus = realtimeBus;
}

export function broadcastRealtimeEvent(type: RealtimeEventType, data?: any) {
  const payload: RealtimeEventPayload = {
    type,
    data,
    timestamp: new Date().toISOString(),
  };

  console.log(`[Realtime Broadcast] Event: ${type}`, data ? JSON.stringify(data).slice(0, 80) : "");
  realtimeBus.emit("event", payload);
}

export function subscribeRealtimeEvents(listener: (payload: RealtimeEventPayload) => void) {
  realtimeBus.on("event", listener);
  return () => {
    realtimeBus.off("event", listener);
  };
}

export { realtimeBus };
