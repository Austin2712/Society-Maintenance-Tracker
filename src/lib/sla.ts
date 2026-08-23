import { prisma } from "./db";

export interface SlaStatus {
  isOverdue: boolean;
  daysOpen: number;
  thresholdDays: number;
  hoursRemaining: number;
}

export async function getSocietyConfig() {
  try {
    let config = await prisma.societyConfig.findUnique({
      where: { id: "default-config" },
    });

    if (!config) {
      config = await prisma.societyConfig.create({
        data: {
          id: "default-config",
          societyName: "Greenwood Grand Residencies",
          overdueThresholdDays: 3,
          autoEmailNotifications: true,
        },
      });
    }

    return config;
  } catch (error) {
    // Fallback if DB is booting
    return {
      id: "default-config",
      societyName: "Greenwood Grand Residencies",
      overdueThresholdDays: 3,
      autoEmailNotifications: true,
      updatedAt: new Date(),
    };
  }
}

export function computeSlaStatus(
  createdAt: string | Date,
  status: string,
  thresholdDays: number = 3,
  resolvedAt?: string | Date | null
): SlaStatus {
  const start = new Date(createdAt).getTime();
  const end = (status === "RESOLVED" && resolvedAt) ? new Date(resolvedAt).getTime() : Date.now();
  const diffHours = (end - start) / (1000 * 60 * 60);
  const daysOpen = Math.floor(diffHours / 24);
  const thresholdHours = thresholdDays * 24;

  const isOverdue = status !== "RESOLVED" && diffHours >= thresholdHours;
  const hoursRemaining = Math.max(0, Math.floor(thresholdHours - diffHours));

  return {
    isOverdue,
    daysOpen,
    thresholdDays,
    hoursRemaining,
  };
}

export async function syncOverdueComplaints(): Promise<number> {
  const config = await getSocietyConfig();
  const thresholdDays = config.overdueThresholdDays;
  const thresholdDate = new Date(Date.now() - thresholdDays * 24 * 60 * 60 * 1000);

  // Mark complaints open beyond threshold as overdue
  const overdueResult = await prisma.complaint.updateMany({
    where: {
      status: { in: ["OPEN", "IN_PROGRESS"] },
      createdAt: { lte: thresholdDate },
      isOverdue: false,
    },
    data: {
      isOverdue: true,
    },
  });

  // Reset any resolved complaints that shouldn't be flagged overdue
  await prisma.complaint.updateMany({
    where: {
      status: "RESOLVED",
      isOverdue: true,
    },
    data: {
      isOverdue: false,
    },
  });

  return overdueResult.count;
}
