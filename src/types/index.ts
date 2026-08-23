export type Role = 'ADMIN' | 'RESIDENT';
export type ComplaintStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface UserSession {
  id: string;
  email: string;
  adminId?: string | null;
  name: string;
  role: Role;
  flatNumber?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  gender?: string | null;
}

export interface ComplaintWithRelations {
  id: string;
  residentId: string;
  resident: {
    id: string;
    name: string;
    email: string;
    flatNumber: string | null;
    phone: string | null;
  };
  category: string;
  title: string;
  description: string;
  photoUrl: string | null;
  status: ComplaintStatus;
  priority: Priority;
  isOverdue: boolean;
  assignedTechnicianName?: string | null;
  assignedTechnicianPhone?: string | null;
  estimatedCost?: number | null;
  completionOtp?: string | null;
  isOtpVerified?: boolean;
  rating: number | null;
  feedback: string | null;
  resolvedAt: string | Date | null;
  reopenedAt: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  history: ComplaintHistoryItem[];
}

export interface EmergencyContactItem {
  id: string;
  serviceName: string;
  contactPerson: string | null;
  phone: string;
  category: string;
  isAvailable24x7: boolean;
}

export interface ComplaintHistoryItem {
  id: string;
  complaintId: string;
  actorId: string;
  actor: {
    id: string;
    name: string;
    role: Role;
  };
  previousStatus: ComplaintStatus | null;
  newStatus: ComplaintStatus;
  note: string | null;
  timestamp: string | Date;
}

export interface NoticeItem {
  id: string;
  adminId: string;
  admin: {
    id: string;
    name: string;
  };
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface SocietyConfigItem {
  id: string;
  societyName: string;
  overdueThresholdDays: number;
  autoEmailNotifications: boolean;
  updatedAt: string | Date;
}

export interface AnalyticsData {
  totalComplaints: number;
  openComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  overdueComplaints: number;
  resolutionRate: number; // percentage
  averageResolutionDays: number;
  totalSpend?: number;
  totalResidents?: number;
  byCategory: { category: string; count: number; overdueCount: number; totalCost?: number }[];
  byPriority: { priority: string; count: number }[];
  recentTrends: { date: string; created: number; resolved: number }[];
  dailyTrends?: { day: string; count: number }[];
}

export const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Elevator',
  'Water Supply',
  'Security & Gate',
  'Housekeeping & Waste',
  'Carpentry & Masonry',
  'Gardening & Landscaping',
  'Pest Control',
  'General Maintenance'
] as const;
