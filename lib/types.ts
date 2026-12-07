export type Role = "citizen" | "department_staff" | "admin" | "super_admin";

export type ComplaintStatus =
  | "Submitted"
  | "Under Review"
  | "Verified"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Rejected"
  | "Reopened";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
  suspended?: boolean;
  createdAt: string;
}

export interface ComplaintUpdate {
  id: string;
  status: ComplaintStatus;
  remark: string;
  by: string;
  at: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: ComplaintStatus;
  reporterName: string;
  reporterEmail: string;
  address: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  department?: string;
  assignedTo?: string;
  images: string[];
  resolutionImages?: string[];
  createdAt: string;
  updatedAt: string;
  updates: ComplaintUpdate[];
}

export interface NotificationItem {
  id: string;
  userEmail: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
  level: "info" | "warn" | "error";
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  kind: "image" | "video" | "other";
  uploadedBy: string;
  createdAt: string;
  published: boolean;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  announcement: string;
  contactEmail: string;
  contactPhone: string;
  maintenanceMode: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export const SUPER_ADMIN_EMAIL = "joelkazhudadiyil@gmail.com";

export const CATEGORIES = [
  "Roads and Potholes",
  "Streetlight Problems",
  "Garbage and Sanitation",
  "Drainage and Sewage",
  "Water Supply",
  "Public Property Damage",
  "Traffic and Road Safety",
  "Other Civic Issues",
];

export const DEPARTMENTS = [
  "Roads and Infrastructure",
  "Electrical and Streetlights",
  "Sanitation and Waste",
  "Water Supply",
  "Drainage",
  "Public Works",
  "Traffic Management",
];

export const STATUS_FLOW: ComplaintStatus[] = [
  "Submitted",
  "Under Review",
  "Verified",
  "Assigned",
  "In Progress",
  "Resolved",
];

export function isSuperAdminEmail(email: string) {
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}
