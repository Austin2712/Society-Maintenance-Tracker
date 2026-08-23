# System Design: Society Maintenance Tracker & Smart Community Management Platform

## 1. Executive Summary & Architecture Overview
The Society Maintenance Tracker is an enterprise-grade, event-driven web application built with **Next.js (App Router)**, **Prisma ORM**, **PostgreSQL**, **Supabase Storage**, and **Resend**. The platform addresses core operational bottlenecks in apartment societies: lack of complaint transparency, slow issue resolution, untracked overdue tasks, and fragmented resident communications.

The architecture emphasizes:
- **Role-Based Access Control (RBAC)**: Strict segregation between `ADMIN` and `RESIDENT` personas.
- **Finite State Machine (FSM) Lifecycle**: Predictable transitions for maintenance complaints.
- **Immutable Audit Trails**: Relational history tracking for accountability.
- **Dynamic SLA Overdue Engine**: Automated calculation against configurable thresholds.
- **Zero-Jank Micro-Interactions**: Linear-inspired UI built with Tailwind CSS and Framer Motion.

---

## 2. Complaint Lifecycle & Audit Trail Architecture

### Lifecycle State Machine
A maintenance issue flows through strict finite states:
$$\text{OPEN} \xrightarrow{\text{Admin Assignment / Triage}} \text{IN\_PROGRESS} \xrightarrow{\text{Resolution}} \text{RESOLVED}$$

- **`OPEN`**: Initial state on resident submission. Accessible to all admins in the triage queue.
- **`IN_PROGRESS`**: Assigned to technicians or vendor teams; internal notes recorded.
- **`RESOLVED`**: Issue marked complete with resolution timestamp (`resolvedAt`). Triggers satisfaction rating and starts the 48-hour Reopen SLA timer.
- **Reopen Flow**: Within 48 hours, a resident can transition a `RESOLVED` ticket back to `OPEN` if the defect reoccurs. After 48 hours, the ticket is permanently closed.

### Relational History Model
To eliminate ambiguity regarding past actions, the database maintains a dedicated `ComplaintHistory` ledger:

```prisma
model ComplaintHistory {
  id             String          @id @default(uuid())
  complaintId    String
  complaint      Complaint       @relation(fields: [complaintId], references: [id], onDelete: Cascade)
  actorId        String
  actor          User            @relation("ActorHistory", fields: [actorId], references: [id], onDelete: Cascade)
  previousStatus ComplaintStatus?
  newStatus      ComplaintStatus
  note           String?
  timestamp      DateTime        @default(now())

  @@index([complaintId])
  @@index([actorId])
  @@index([timestamp])
}
```

Every state mutation executes within an atomic database transaction (`prisma.$transaction`). An update guarantees simultaneous writing of the complaint status and the corresponding history record containing:
1. Actor ID (Admin or Resident).
2. Previous and New state values.
3. Timestamp (millisecond precision).
4. Qualitative administrative note / work description.

---

## 3. Automated Overdue Engine & Priority Scheduling

### Dynamic SLA Thresholding
Overdue detection avoids rigid hardcoded dates. Society administrators configure an `overdueThresholdDays` parameter stored in `SocietyConfig` (default: 3 days).

The SLA engine computes the elapsed duration:
$$\Delta t = \text{Date.now}() - \text{createdAt}$$
$$\text{isOverdue} = (\text{status} \neq \text{RESOLVED}) \land (\Delta t \ge \text{thresholdDays} \times 24 \times 3600 \times 1000)$$

### Execution Strategy & Feed Surfacing
1. **Background Scheduled Cron (`/api/cron/overdue`)**: Executes periodically (via Vercel Cron or webhook) to evaluate open records in bulk and flip the `isOverdue` boolean flag.
2. **Query-Level Synchronization**: Whenever the complaints endpoint is queried, a lightweight sync routine evaluates active tickets against the latest threshold setting.
3. **Admin Feed Prioritization**: Multi-column index ordering prioritizes overdue items to the top of the admin feed:
   ```typescript
   orderBy: [
     { isOverdue: "desc" },
     { createdAt: "desc" }
   ]
   ```
4. **Visual Telemetry**: Overdue tickets display an animated pulsing `Flame` badge and high-contrast rose highlights in both Data Table and Kanban views.

---

## 4. Secure Media Upload Pipeline & Client-Side Compression

### Edge Optimization & Storage Architecture
Uploading uncompressed mobile camera photos (5–15MB) causes latency spikes and high storage costs. The platform implements a two-stage media optimization pipeline:

```
Resident Device (File Selection)
   │
   ▼
[ browser-image-compression ] ──> Max 800KB / 1600px WebWorker
   │
   ▼
Multipart Network Dispatch (`/api/upload`)
   │
   ▼
Supabase Storage CDN Bucket (`complaints`)
   │
   ▼
Immutable Public URL stored on `Complaint.photoUrl`
```

1. **Client Compression**: `browser-image-compression` executes off the main UI thread via WebWorkers, reducing image sizes to under 800KB before any bytes traverse the network.
2. **Bucket Isolation**: Photos are stored with unique timestamp hashes in the `complaints` Supabase storage bucket.
3. **Resilient Fallback**: If external storage credentials are in transit, the pipeline safely formats compressed base64 data payloads to guarantee zero failed submissions.

---

## 5. Notification Flow & Email Engine

### Event-Driven Dispatch
The application uses the Resend API engine with dynamic, responsive HTML email templates:

```
[ Event: Status Change / Pinned Notice ]
                 │
                 ▼
     lib/email.ts (Dispatcher)
                 │
      ┌──────────┴──────────┐
      ▼                     ▼
[ Resend API ]     [ Console & In-App Audit ]
 (HTML Email)        (Sandbox Fallback)
```

1. **Complaint Registered**: Resident receives confirmation with unique ticket ID (`#XXXXXXXX`) and category details.
2. **Status Transition**: Sent to resident when admin updates status to `IN_PROGRESS` or `RESOLVED`, embedding the admin's internal note and action log.
3. **Important Notice Broadcast**: When an admin publishes a pinned announcement, the system dispatches an email blast to all registered residents.
4. **Resilient Execution**: Email dispatches are decoupled from API response completion using non-blocking promises, ensuring that third-party rate limits never stall user interactions.
