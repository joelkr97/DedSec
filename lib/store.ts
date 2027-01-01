import { randomUUID, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import {
  AuditLog,
  CATEGORIES,
  Complaint,
  ComplaintStatus,
  ContactMessage,
  MediaAsset,
  NotificationItem,
  Role,
  SiteSettings,
  User,
} from "./types";

export interface AuthUser extends User {
  passwordHash: string;
  salt: string;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

interface Store {
  complaints: Complaint[];
  users: AuthUser[];
  sessions: Session[];
  notifications: NotificationItem[];
  audit: AuditLog[];
  media: MediaAsset[];
  settings: SiteSettings;
  contacts: ContactMessage[];
  recoveryCodes: Record<string, { code: string; expiresAt: number }>;
  seeded: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __civictrackStore: Store | undefined;
}

export function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}
export function verifyPassword(password: string, salt: string, expectedHash: string) {
  const actual = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export function superAdminClaimed() {
  return getStore().users.some((u) => u.role === "super_admin");
}

export function newSalt() {
  return randomBytes(16).toString("hex");
}

const DEMO_REPORTERS = [
  { name: "Anitha Thomas", email: "anitha@example.in" },
  { name: "Rahul Menon", email: "rahul@example.in" },
  { name: "Divya Nair", email: "divya@example.in" },
  { name: "Arun Kumar", email: "arun@example.in" },
  { name: "Meera Pillai", email: "meera@example.in" },
  { name: "Suresh Babu", email: "suresh@example.in" },
];

const DEMO_COMPLAINTS: Array<{
  title: string;
  description: string;
  category: string;
  priority: Complaint["priority"];
  status: ComplaintStatus;
  address: string;
  lat: number;
  lng: number;
  daysAgo: number;
  department?: string;
}> = [
  { title: "Large pothole near MG Road junction", description: "A deep pothole, almost 2 feet wide, has formed at the MG Road junction. Two-wheelers are swerving dangerously to avoid it, especially after rain.", category: "Roads and Potholes", priority: "High", status: "In Progress", address: "MG Road, Kochi", lat: 9.967, lng: 76.284, daysAgo: 6, department: "Roads and Infrastructure" },
  { title: "Streetlight not working for a week", description: "The streetlight outside the community hall has not worked for a week. The lane is completely dark at night and residents feel unsafe.", category: "Streetlight Problems", priority: "Medium", status: "Assigned", address: "Panampilly Nagar, Kochi", lat: 9.962, lng: 76.296, daysAgo: 5, department: "Electrical and Streetlights" },
  { title: "Garbage pile not collected for 4 days", description: "Household waste has piled up near the market entrance and is attracting stray animals. Collection has not happened for four days.", category: "Garbage and Sanitation", priority: "High", status: "Under Review", address: "Broadway Market, Kochi", lat: 9.975, lng: 76.281, daysAgo: 4 },
  { title: "Blocked drain overflowing on main road", description: "The drain near the bus stop is blocked with silt and plastic. Rainwater is overflowing onto the road and into nearby shops.", category: "Drainage and Sewage", priority: "Urgent", status: "Verified", address: "Kaloor, Kochi", lat: 9.994, lng: 76.29, daysAgo: 3, department: "Drainage" },
  { title: "No water supply in our street since yesterday", description: "Tap water supply has stopped completely since yesterday morning. Around 40 families are affected and have to buy water.", category: "Water Supply", priority: "Urgent", status: "Submitted", address: "Fort Kochi", lat: 9.965, lng: 76.242, daysAgo: 1, department: "Water Supply" },
  { title: "Broken park bench and damaged fence", description: "Two benches in the children's park are broken and a section of the fence is missing, letting stray dogs enter the play area.", category: "Public Property Damage", priority: "Low", status: "Resolved", address: "Subhash Park, Kochi", lat: 9.972, lng: 76.276, daysAgo: 12, department: "Public Works" },
  { title: "Traffic signal timing too short for pedestrians", description: "The green signal for pedestrians at this crossing lasts only a few seconds. Elderly people cannot cross in time.", category: "Traffic and Road Safety", priority: "Medium", status: "Resolved", address: "Vyttila Junction, Kochi", lat: 9.968, lng: 76.322, daysAgo: 10, department: "Traffic Management" },
  { title: "Potholes across the entire lane", description: "The whole lane is full of potholes after the last rain. Cars bottom out and auto-rickshaws refuse to enter.", category: "Roads and Potholes", priority: "High", status: "Resolved", address: "Edappally, Kochi", lat: 10.025, lng: 76.308, daysAgo: 14, department: "Roads and Infrastructure" },
  { title: "Streetlight flickering all night", description: "The streetlight flickers continuously and makes a buzzing sound. It is disturbing residents and may be a fire risk.", category: "Streetlight Problems", priority: "Medium", status: "In Progress", address: "Kadavanthra, Kochi", lat: 9.966, lng: 76.301, daysAgo: 7, department: "Electrical and Streetlights" },
  { title: "Overflowing community waste bin", description: "The community bin is overflowing and waste is spilling onto the footpath. It needs emptying and a larger bin.", category: "Garbage and Sanitation", priority: "Medium", status: "Assigned", address: "Mattancherry, Kochi", lat: 9.957, lng: 76.259, daysAgo: 2, department: "Sanitation and Waste" },
  { title: "Sewage water leaking onto the road", description: "Sewage is leaking from a manhole cover and flowing onto the road. The smell is unbearable and it is a health hazard.", category: "Drainage and Sewage", priority: "Urgent", status: "Submitted", address: "Palarivattom, Kochi", lat: 9.997, lng: 76.308, daysAgo: 1, department: "Drainage" },
  { title: "Low water pressure for two weeks", description: "Water pressure has been very low for two weeks. Water reaches only the ground floor and upper floors get nothing.", category: "Water Supply", priority: "Medium", status: "Under Review", address: "Thrikkakara, Kochi", lat: 10.025, lng: 76.325, daysAgo: 9, department: "Water Supply" },
  { title: "Damaged bus shelter roof", description: "The roof of the bus shelter is damaged and leaks in the rain. Commuters waiting for buses get drenched.", category: "Public Property Damage", priority: "Low", status: "Verified", address: "Aluva, Kochi", lat: 10.107, lng: 76.351, daysAgo: 8, department: "Public Works" },
  { title: "No zebra crossing near school", description: "There is no zebra crossing or speed breaker near the school gate. Children cross a busy road every morning.", category: "Traffic and Road Safety", priority: "High", status: "Submitted", address: "Kakkanad, Kochi", lat: 10.006, lng: 76.345, daysAgo: 3, department: "Traffic Management" },
  { title: "Road dug up and left unfinished", description: "A section of road was dug up for cable work a month ago and never restored. The loose gravel is dangerous for two-wheelers.", category: "Roads and Potholes", priority: "High", status: "Reopened", address: "Tripunithura, Kochi", lat: 9.945, lng: 76.331, daysAgo: 11, department: "Roads and Infrastructure" },
  { title: "Garbage dumped in empty plot", description: "People are dumping construction waste and garbage in the empty plot next to our homes. It has become a mosquito breeding site.", category: "Garbage and Sanitation", priority: "Medium", status: "Resolved", address: "Cheranalloor, Kochi", lat: 10.035, lng: 76.29, daysAgo: 15 },
  { title: "Streetlight pole leaning dangerously", description: "A streetlight pole is leaning at an angle after the storm and looks like it could fall onto the road.", category: "Streetlight Problems", priority: "Urgent", status: "In Progress", address: "Willingdon Island, Kochi", lat: 9.956, lng: 76.267, daysAgo: 2, department: "Electrical and Streetlights" },
  { title: "Waterlogging after every rain", description: "Our street floods after even light rain because the drains are silted. Water enters ground-floor homes.", category: "Drainage and Sewage", priority: "High", status: "Resolved", address: "Elamkulam, Kochi", lat: 9.971, lng: 76.305, daysAgo: 18, department: "Drainage" },
];

function seed(store: Store) {
  const now = Date.now();
  store.complaints = DEMO_COMPLAINTS.map((d, i) => {
    const reporter = DEMO_REPORTERS[i % DEMO_REPORTERS.length];
    const created = new Date(now - d.daysAgo * 86400000);
    const id = `CT-2026-${String(i + 1).padStart(4, "0")}`;
    return {
      id,
      title: d.title,
      description: d.description,
      category: d.category,
      priority: d.priority,
      status: d.status,
      reporterName: reporter.name,
      reporterEmail: reporter.email,
      address: d.address,
      lat: d.lat,
      lng: d.lng,
      department: d.department,
      images: [],
      resolutionImages: [],
      createdAt: created.toISOString(),
      updatedAt: new Date(created.getTime() + 3600000).toISOString(),
      updates: [
        { id: randomUUID(), status: "Submitted", remark: "Complaint submitted by citizen.", by: reporter.name, at: created.toISOString() },
        ...(d.status !== "Submitted"
          ? [{ id: randomUUID(), status: d.status, remark: `Status updated to ${d.status}.`, by: "CivicTrack team", at: new Date(created.getTime() + 3600000).toISOString() }]
          : []),
      ],
    } as Complaint;
  });
  store.seeded = true;
}

export function getStore(): Store {
  if (!globalThis.__civictrackStore) {
    const s: Store = {
      complaints: [],
      users: [],
      sessions: [],
      notifications: [],
      audit: [],
      media: [],
      settings: {
        siteName: "CivicTrack",
        tagline: "Your City. Your Voice. A Better Tomorrow.",
        announcement: "",
        contactEmail: "support@civictrack.example",
        contactPhone: "+91 98765 43210",
        maintenanceMode: false,
      },
      contacts: [],
      recoveryCodes: {},
      seeded: false,
    };
    globalThis.__civictrackStore = s;
    seed(s);
    logAudit("system", "Demo data seeded", "18 clearly-labelled DEMO complaints were seeded.", "info");
  }
  return globalThis.__civictrackStore;
}

export function publicUser(u: AuthUser): User {
  const { passwordHash: _h, salt: _s, ...rest } = u;
  return rest;
}

export function logAudit(actor: string, action: string, detail: string, level: AuditLog["level"] = "info") {
  const s = getStore();
  s.audit.unshift({ id: randomUUID(), at: new Date().toISOString(), actor, action, detail, level });
  if (s.audit.length > 500) s.audit.length = 500;
}

export function notify(userEmail: string, title: string, body: string) {
  const s = getStore();
  s.notifications.unshift({ id: randomUUID(), userEmail: userEmail.toLowerCase(), title, body, read: false, createdAt: new Date().toISOString() });
}

export function nextComplaintId(): string {
  const s = getStore();
  return `CT-2026-${String(s.complaints.length + 1).padStart(4, "0")}`;
}

export function stats() {
  const s = getStore();
  const total = s.complaints.length;
  const resolved = s.complaints.filter((c) => c.status === "Resolved").length;
  const inProgress = s.complaints.filter((c) => ["Assigned", "In Progress", "Under Review", "Verified"].includes(c.status)).length;
  const pending = s.complaints.filter((c) => c.status === "Submitted" || c.status === "Reopened").length;
  const byCategory = CATEGORIES.map((cat) => ({ category: cat, count: s.complaints.filter((c) => c.category === cat).length }));
  const byStatus = [...new Set(s.complaints.map((c) => c.status))].map((st) => ({ status: st, count: s.complaints.filter((c) => c.status === st).length }));
  const byDepartment = [...new Set(s.complaints.map((c) => c.department).filter(Boolean) as string[])].map((d) => ({
    department: d,
    total: s.complaints.filter((c) => c.department === d).length,
    resolved: s.complaints.filter((c) => c.department === d && c.status === "Resolved").length,
  }));
  return { total, resolved, inProgress, pending, resolutionRate: total ? Math.round((resolved / total) * 100) : 0, byCategory, byStatus, byDepartment, users: s.users.length };
}

export function createSession(userId: string): Session {
  const s = getStore();
  const session = { token: randomBytes(32).toString("hex"), userId, createdAt: new Date().toISOString() };
  s.sessions.push(session);
  return session;
}

export function getUserFromToken(token: string | undefined | null): AuthUser | null {
  if (!token) return null;
  const s = getStore();
  const session = s.sessions.find((x) => x.token === token);
  if (!session) return null;
  return s.users.find((u) => u.id === session.userId) || null;
}

export function revokeSessionsForUser(userId: string, exceptToken?: string) {
  const s = getStore();
  s.sessions = s.sessions.filter((x) => x.userId !== userId || (exceptToken && x.token === exceptToken));
}

export function revokeSession(token: string) {
  const s = getStore();
  s.sessions = s.sessions.filter((x) => x.token !== token);
}

export type { Role };
