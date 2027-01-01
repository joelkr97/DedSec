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
  phone?: string;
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
  area?: string;
  subcategory?: string;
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
  "Roads & Infrastructure",
  "Electrical & Streetlighting",
  "Solid Waste Management",
  "Drainage & Sewerage",
  "Water Supply",
  "Parks & Public Property",
  "Traffic Engineering",
];

export const AREAS = ["MG Road","Koramangala","Indiranagar","Whitefield","Hebbal","Jayanagar","Malleshwaram","Electronic City","Yelahanka","Rajajinagar"];

export const CATEGORY_META: Record<string, { color: string; icon: string; description: string; department: string; subcategories: string[] }> = {
  "Roads and Potholes": { color: "#b45309", icon: "construction", description: "Potholes, broken surfaces, footpaths and road damage.", department: "Roads & Infrastructure", subcategories: ["Pothole","Broken road surface","Damaged footpath","Road cave-in","Missing road markings"] },
  "Streetlight Problems": { color: "#ca8a04", icon: "lightbulb", description: "Non-working, flickering or damaged streetlights.", department: "Electrical & Streetlighting", subcategories: ["Light not working","Flickering light","Damaged pole","Exposed wiring","Entire stretch dark"] },
  "Garbage and Sanitation": { color: "#15803d", icon: "trash-2", description: "Garbage piles, missed collection and sanitation.", department: "Solid Waste Management", subcategories: ["Garbage pile","Overflowing bin","Missed collection","Illegal dumping","Dead animal removal"] },
  "Drainage and Sewage": { color: "#0e7490", icon: "waves", description: "Blocked drains, sewage overflow and waterlogging.", department: "Drainage & Sewerage", subcategories: ["Blocked drain","Sewage overflow","Open manhole","Waterlogging","Foul smell"] },
  "Water Supply": { color: "#0369a1", icon: "droplets", description: "Leaks, burst pipes, low pressure and contamination.", department: "Water Supply", subcategories: ["Pipe leak","Burst main","Low pressure","No supply","Contaminated water"] },
  "Public Property Damage": { color: "#7c3aed", icon: "landmark", description: "Damage to parks, benches, walls and public assets.", department: "Parks & Public Property", subcategories: ["Broken bench","Park damage","Wall / fence damage","Playground equipment","Encroachment"] },
  "Traffic and Road Safety": { color: "#c62f3b", icon: "traffic-cone", description: "Signals, signage, speeding and dangerous junctions.", department: "Traffic Engineering", subcategories: ["Signal not working","Missing signage","Dangerous junction","Speeding hotspot","Broken divider"] },
  "Other Civic Issues": { color: "#475569", icon: "circle-alert", description: "Any other civic problem that needs attention.", department: "Roads & Infrastructure", subcategories: ["Stray animal menace","Noise / nuisance","Tree hazard","Other"] },
};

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
