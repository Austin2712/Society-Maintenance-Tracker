import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Society Maintenance Tracker database seeding...");

  // 1. Upsert Society Config
  await prisma.societyConfig.upsert({
    where: { id: "default-config" },
    update: {
      societyName: "CivicSync Grand Residencies",
      overdueThresholdDays: 3,
      autoEmailNotifications: true,
    },
    create: {
      id: "default-config",
      societyName: "CivicSync Grand Residencies",
      overdueThresholdDays: 3,
      autoEmailNotifications: true,
    },
  });

  const passwordAdmin = await bcrypt.hash("admin123", 10);
  const passwordResident = await bcrypt.hash("resident123", 10);

  // 2. Upsert Admins
  const admin1 = await prisma.user.upsert({
    where: { email: "admin@society.com" },
    update: {
      adminId: "ADM-CIVIC-101",
    },
    create: {
      email: "admin@society.com",
      adminId: "ADM-CIVIC-101",
      name: "Marcus Vance",
      passwordHash: passwordAdmin,
      role: "ADMIN",
      flatNumber: "Mgmt Office 1",
      phone: "+1 (555) 019-2834",
    },
  });

  const admin2 = await prisma.user.upsert({
    where: { email: "facility@society.com" },
    update: {
      adminId: "ADM-CIVIC-102",
    },
    create: {
      email: "facility@society.com",
      adminId: "ADM-CIVIC-102",
      name: "Elena Rostova",
      passwordHash: passwordAdmin,
      role: "ADMIN",
      flatNumber: "Facility Desk",
      phone: "+1 (555) 019-5821",
    },
  });

  // 3. Upsert Residents
  const resident1 = await prisma.user.upsert({
    where: { email: "resident@society.com" },
    update: {},
    create: {
      email: "resident@society.com",
      name: "Alexander Wright",
      passwordHash: passwordResident,
      role: "RESIDENT",
      flatNumber: "Tower A - 402",
      phone: "+1 (555) 234-5678",
    },
  });

  const resident2 = await prisma.user.upsert({
    where: { email: "sarah.c@society.com" },
    update: {},
    create: {
      email: "sarah.c@society.com",
      name: "Sarah Connor",
      passwordHash: passwordResident,
      role: "RESIDENT",
      flatNumber: "Tower B - 805",
      phone: "+1 (555) 876-5432",
    },
  });

  const resident3 = await prisma.user.upsert({
    where: { email: "david.m@society.com" },
    update: {},
    create: {
      email: "david.m@society.com",
      name: "David Miller",
      passwordHash: passwordResident,
      role: "RESIDENT",
      flatNumber: "Tower C - 104",
      phone: "+1 (555) 432-1098",
    },
  });

  // Clear existing complaints and notices to avoid duplicate clutter during reseeds
  await prisma.complaintHistory.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.notice.deleteMany();

  // 4. Create Notices (Regular & Pinned/Important)
  await prisma.notice.create({
    data: {
      adminId: admin1.id,
      title: "Quarterly Water Tank Cleaning & Pressure Testing",
      content:
        "Please be advised that the overhead and underground water reservoirs for Towers A, B, and C will undergo deep cleaning this Saturday from 09:00 AM to 03:00 PM. Water supply will be intermittently suspended during these hours. Please store sufficient water in advance.",
      isPinned: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    },
  });

  await prisma.notice.create({
    data: {
      adminId: admin2.id,
      title: "Passenger Elevator Modernization in Tower B",
      content:
        "Schindler technicians will be servicing Elevator #2 in Tower B on Thursday between 10:00 AM and 01:00 PM. Service elevator #3 will remain fully operational for resident convenience.",
      isPinned: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36), // 36 hours ago
    },
  });

  await prisma.notice.create({
    data: {
      adminId: admin1.id,
      title: "Clubhouse EV Charging Bay Commissioning",
      content:
        "Four Level-2 EV charging points have been energized in the basement parking adjacent to the clubhouse. Residents can scan the QR code on the charger to initiate charging sessions.",
      isPinned: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72), // 3 days ago
    },
  });

  // 5. Create Realistic Complaints & Audit Histories

  // Complaint 1: Overdue Complaint (Open for 4.5 days)
  const c1 = await prisma.complaint.create({
    data: {
      residentId: resident1.id,
      category: "Plumbing",
      title: "Main Kitchen Drain Backflow and Trap Leak",
      description:
        "Continuous water dripping from the kitchen sink trap pipe into the sub-cabinet. Strong foul odor during morning hours.",
      photoUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
      priority: "HIGH",
      isOverdue: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4.5), // 4.5 days ago (> 3 days threshold)
    },
  });

  await prisma.complaintHistory.create({
    data: {
      complaintId: c1.id,
      actorId: resident1.id,
      previousStatus: null,
      newStatus: "OPEN",
      note: "Complaint submitted by resident with attached photo evidence.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4.5),
    },
  });

  // Complaint 2: In Progress Complaint
  const c2 = await prisma.complaint.create({
    data: {
      residentId: resident2.id,
      category: "Electrical",
      title: "Corridor Light Fixture Sparking & Tripping MCB",
      description:
        "8th floor lobby ceiling light fixture flickered rapidly and tripped the secondary circuit breaker twice this evening.",
      photoUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
      status: "IN_PROGRESS",
      priority: "HIGH",
      isOverdue: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28), // 28 hours ago
    },
  });

  await prisma.complaintHistory.createMany({
    data: [
      {
        complaintId: c2.id,
        actorId: resident2.id,
        previousStatus: null,
        newStatus: "OPEN",
        note: "Issue reported with urgent electrical hazard note.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28),
      },
      {
        complaintId: c2.id,
        actorId: admin1.id,
        previousStatus: "OPEN",
        newStatus: "IN_PROGRESS",
        note: "Assigned to resident electrical contractor Apex Power. Replacement ballasts dispatched.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 14),
      },
    ],
  });

  // Complaint 3: Resolved Complaint with Resident Rating & Feedback
  const c3 = await prisma.complaint.create({
    data: {
      residentId: resident3.id,
      category: "Carpentry & Masonry",
      title: "Basement Parking Ramp Expansion Joint Seal Damaged",
      description:
        "The rubber expansion joint bead at the basement 1 entry ramp is dislodged and making loud clunking noise when cars pass over.",
      photoUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
      status: "RESOLVED",
      priority: "MEDIUM",
      isOverdue: false,
      rating: 5,
      feedback: "Fixed promptly within 24 hours. Excellent sealant job on the ramp!",
      resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 32),
    },
  });

  await prisma.complaintHistory.createMany({
    data: [
      {
        complaintId: c3.id,
        actorId: resident3.id,
        previousStatus: null,
        newStatus: "OPEN",
        note: "Ticket raised by resident.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 32),
      },
      {
        complaintId: c3.id,
        actorId: admin2.id,
        previousStatus: "OPEN",
        newStatus: "IN_PROGRESS",
        note: "Civil masonry team scheduled for evening slot.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 20),
      },
      {
        complaintId: c3.id,
        actorId: admin2.id,
        previousStatus: "IN_PROGRESS",
        newStatus: "RESOLVED",
        note: "Heavy-duty neoprene joint seal secured with anchor bolts. Tested with vehicle movement.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
      },
    ],
  });

  // Complaint 4: Open Complaint (Fresh)
  const c4 = await prisma.complaint.create({
    data: {
      residentId: resident1.id,
      category: "Elevator",
      title: "Tower A Lift #1 Floor Sensor Alignment Issue",
      description:
        "Lift cabin stops approximately 1.5 inches above floor level on the 4th floor, creating a slight trip hazard.",
      status: "OPEN",
      priority: "MEDIUM",
      isOverdue: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    },
  });

  await prisma.complaintHistory.create({
    data: {
      complaintId: c4.id,
      actorId: resident1.id,
      previousStatus: null,
      newStatus: "OPEN",
      note: "Reported by resident.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
    },
  });

  // Complaint 5: Resolved Complaint (Historical)
  const c5 = await prisma.complaint.create({
    data: {
      residentId: resident2.id,
      category: "Security & Gate",
      title: "North Boom Barrier RFID Sensor Not Detecting Tags",
      description:
        "The automatic RFID scanner fails to trigger the gate arm for Tower B residents during rain.",
      status: "RESOLVED",
      priority: "LOW",
      isOverdue: false,
      rating: 4,
      feedback: "Sensor realignment resolved the issue. Works smoothly now.",
      resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
    },
  });

  await prisma.complaintHistory.createMany({
    data: [
      {
        complaintId: c5.id,
        actorId: resident2.id,
        previousStatus: null,
        newStatus: "OPEN",
        note: "Initial ticket.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72),
      },
      {
        complaintId: c5.id,
        actorId: admin1.id,
        previousStatus: "OPEN",
        newStatus: "RESOLVED",
        note: "Recalibrated ultrasonic proximity trigger and cleaned RFID optical sensor lens.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
      },
    ],
  });

  console.log("✅ Seed completed successfully!");
  console.log("-----------------------------------------");
  console.log("🔑 Demo Admin Credentials:    admin@society.com / admin123");
  console.log("🔑 Demo Resident Credentials: resident@society.com / resident123");
  console.log("-----------------------------------------");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
