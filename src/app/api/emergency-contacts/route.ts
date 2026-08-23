import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const emergencyContactModel = (prisma as any).emergencyContact ?? (prisma as any).emergencyContacts;

    if (!emergencyContactModel) {
      return NextResponse.json({ error: "Emergency contact model is not configured" }, { status: 500 });
    }

    let contacts = await emergencyContactModel.findMany({
      orderBy: { serviceName: "asc" },
    });

    // Seed defaults if empty
    if (contacts.length === 0) {
      await emergencyContactModel.createMany({
        data: [
          {
            serviceName: "Main Security Gatehouse Intercom",
            contactPerson: "Security Desk (Guard In-Charge)",
            phone: "+1 (555) 019-9900",
            category: "SECURITY",
            isAvailable24x7: true,
          },
          {
            serviceName: "Schindler 24x7 Elevator AMC Breakdown Hotline",
            contactPerson: "Schindler Rapid Response Desk",
            phone: "+1 (555) 019-LIFT (5438)",
            category: "ELEVATOR",
            isAvailable24x7: true,
          },
          {
            serviceName: "Society Primary Electrician On-Call",
            contactPerson: "Suresh Kumar (Apex Electricals)",
            phone: "+1 (555) 019-3321",
            category: "ELECTRICIAN",
            isAvailable24x7: true,
          },
          {
            serviceName: "Emergency Water Tanker & Plumber Desk",
            contactPerson: "Rajesh Sharma (Facility Team)",
            phone: "+1 (555) 019-4455",
            category: "PLUMBER",
            isAvailable24x7: true,
          },
          {
            serviceName: "City Fire & Emergency Rescue Department",
            contactPerson: "Station 4 Central",
            phone: "911 / 101",
            category: "FIRE_SAFETY",
            isAvailable24x7: true,
          },
          {
            serviceName: "Apollo Medical Ambulance Desk",
            contactPerson: "Emergency Casualty Dispatch",
            phone: "+1 (555) 019-AMBU (2628)",
            category: "MEDICAL",
            isAvailable24x7: true,
          },
        ],
      });

      contacts = await emergencyContactModel.findMany();
    }

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error("[Emergency Contacts API] Error:", error);
    return NextResponse.json({ error: "Failed to fetch emergency directory" }, { status: 500 });
  }
}
