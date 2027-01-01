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
  title: string; description: string; category: string; priority: Complaint["priority"];
  status: ComplaintStatus; address: string; area: string; subcategory: string;
  lat: number; lng: number; daysAgo: number; department?: string; resolvedDays?: number; idNum: number;
}> = [
  { idNum: 10, title: "Entire residential stretch without lights", description: "Six consecutive streetlights on our street are off. The road is used by many residents returning late and feels unsafe.", category: "Streetlight Problems", subcategory: "Entire stretch dark", priority: "Medium", status: "Submitted", address: "4th Phase main road, Yelahanka", area: "Yelahanka", lat: 13.1007, lng: 77.5963, daysAgo: 1 },
  { idNum: 3, title: "Garbage pile growing for five days near the market", description: "Waste has not been collected for five days and the pile now blocks half the service road. Stray dogs scatter it every night.", category: "Garbage and Sanitation", subcategory: "Garbage pile", priority: "High", status: "Submitted", address: "Main Road, near Hope Farm signal, Whitefield", area: "Whitefield", lat: 12.9698, lng: 77.75, daysAgo: 2 },
  { idNum: 4, title: "Drain choked with silt, sewage on the lane", description: "The roadside drain is fully choked with silt and plastic. Sewage water is flowing across the lane and entering ground-floor shops.", category: "Drainage and Sewage", subcategory: "Blocked drain", priority: "Medium", status: "Under Review", address: "9th Main, 4th Block, Jayanagar", area: "Jayanagar", lat: 12.9308, lng: 77.5838, daysAgo: 3, department: "Drainage & Sewerage" },
  { idNum: 5, title: "Water main burst flooding the service road", description: "A main pipeline has burst and water is gushing several feet into the air. The service road is flooded and traffic is diverted.", category: "Water Supply", subcategory: "Burst main", priority: "Urgent", status: "In Progress", address: "Outer Ring Road service lane, Hebbal", area: "Hebbal", lat: 13.0451, lng: 77.5921, daysAgo: 4, department: "Water Supply" },
  { idNum: 12, title: "Very low water pressure for two weeks", description: "Water pressure has dropped so much that first-floor homes get almost no supply during morning hours.", category: "Water Supply", subcategory: "Low pressure", priority: "Medium", status: "Under Review", address: "Varthur Kodi residential layout, Whitefield", area: "Whitefield", lat: 12.956, lng: 77.737, daysAgo: 5, department: "Water Supply" },
  { idNum: 2, title: "Streetlight pole damaged, stretch is pitch dark", description: "The streetlight fixture is hanging loose with exposed wires and has not worked for a week. The footpath is completely dark after 7 pm.", category: "Streetlight Problems", subcategory: "Damaged pole", priority: "High", status: "Assigned", address: "100 Feet Road, near the metro pillar, Indiranagar", area: "Indiranagar", lat: 12.9784, lng: 77.6408, daysAgo: 6, department: "Electrical & Streetlighting" },
  { idNum: 1, title: "Multiple deep potholes near the junction", description: "Multiple deep potholes have opened up across both lanes after the rain. Two-wheelers are skidding and water hides the depth.", category: "Roads and Potholes", subcategory: "Pothole", priority: "Urgent", status: "In Progress", address: "80 Feet Road, near Sony World junction, Koramangala", area: "Koramangala", lat: 12.9352, lng: 77.6245, daysAgo: 7, department: "Roads & Infrastructure" },
  { idNum: 6, title: "Overflowing community waste bin", description: "The community bin is overflowing and waste is spilling onto the footpath. It needs emptying and a larger bin.", category: "Garbage and Sanitation", subcategory: "Overflowing bin", priority: "Medium", status: "Assigned", address: "8th Cross, Malleshwaram", area: "Malleshwaram", lat: 13.0035, lng: 77.5648, daysAgo: 8, department: "Solid Waste Management" },
  { idNum: 7, title: "Broken footpath slabs near the bus stop", description: "Footpath slabs are broken and tilted, forcing pedestrians onto the road during peak traffic.", category: "Roads and Potholes", subcategory: "Damaged footpath", priority: "Medium", status: "Verified", address: "MG Road, near Trinity Circle", area: "MG Road", lat: 12.9733, lng: 77.6197, daysAgo: 9, department: "Roads & Infrastructure" },
  { idNum: 8, title: "Sewage overflow after every rain", description: "Our street floods after even light rain because the drains are silted. Water enters ground-floor homes.", category: "Drainage and Sewage", subcategory: "Waterlogging", priority: "High", status: "Resolved", address: "5th Block, Rajajinagar", area: "Rajajinagar", lat: 12.99, lng: 77.552, daysAgo: 20, department: "Drainage & Sewerage", resolvedDays: 8 },
  { idNum: 9, title: "Garbage dumped in empty plot", description: "People are dumping construction waste and garbage in the empty plot next to our homes. It has become a mosquito breeding site.", category: "Garbage and Sanitation", subcategory: "Illegal dumping", priority: "Medium", status: "Resolved", address: "Phase 1, Electronic City", area: "Electronic City", lat: 12.8452, lng: 77.66, daysAgo: 18, department: "Solid Waste Management", resolvedDays: 6 },
  { idNum: 11, title: "Traffic signal not working at peak hour", description: "The signal goes dark every evening peak hour and traffic becomes chaotic at this busy junction.", category: "Traffic and Road Safety", subcategory: "Signal not working", priority: "High", status: "Resolved", address: "MG Road, near Anil Kumble Circle", area: "MG Road", lat: 12.9755, lng: 77.606, daysAgo: 16, department: "Traffic Engineering", resolvedDays: 5 },
  { idNum: 13, title: "Broken park bench and damaged fence", description: "Two benches in the children's park are broken and a section of the fence is missing, letting stray dogs enter the play area.", category: "Public Property Damage", subcategory: "Broken bench", priority: "Low", status: "Resolved", address: "Cubbon Park side gate, MG Road", area: "MG Road", lat: 12.9763, lng: 77.5929, daysAgo: 15, department: "Parks & Public Property", resolvedDays: 7 },
  { idNum: 14, title: "Road dug up and left unfinished", description: "A section of road was dug up for cable work a month ago and never restored. The loose gravel is dangerous for two-wheelers.", category: "Roads and Potholes", subcategory: "Broken road surface", priority: "High", status: "Reopened", address: "2nd Stage, Rajajinagar", area: "Rajajinagar", lat: 12.988, lng: 77.555, daysAgo: 14, department: "Roads & Infrastructure" },
  { idNum: 15, title: "Flickering streetlight all night", description: "The streetlight flickers continuously and makes a buzzing sound. It is disturbing residents and may be a fire risk.", category: "Streetlight Problems", subcategory: "Flickering light", priority: "Medium", status: "Resolved", address: "7th Block, Jayanagar", area: "Jayanagar", lat: 12.927, lng: 77.583, daysAgo: 13, department: "Electrical & Streetlighting", resolvedDays: 6.2 },
  { idNum: 16, title: "Missed garbage collection for a week", description: "Door-to-door collection has not come for a week and household waste is piling up at every gate.", category: "Garbage and Sanitation", subcategory: "Missed collection", priority: "Medium", status: "Resolved", address: "6th Block, Koramangala", area: "Koramangala", lat: 12.934, lng: 77.62, daysAgo: 12, department: "Solid Waste Management", resolvedDays: 8 },
  { idNum: 17, title: "Open manhole on the footpath", description: "A manhole cover is missing on the footpath near the school. Children walk this way every morning.", category: "Drainage and Sewage", subcategory: "Open manhole", priority: "Urgent", status: "Verified", address: "15th Cross, Malleshwaram", area: "Malleshwaram", lat: 13.006, lng: 77.57, daysAgo: 3, department: "Drainage & Sewerage" },
  { idNum: 18, title: "No zebra crossing near school", description: "There is no zebra crossing or speed breaker near the school gate. Children cross a busy road every morning.", category: "Traffic and Road Safety", subcategory: "Dangerous junction", priority: "High", status: "Submitted", address: "Phase 2, Electronic City", area: "Electronic City", lat: 12.848, lng: 77.682, daysAgo: 2 },
];

function seed(store: Store) {
  const now = Date.now();
  store.complaints = DEMO_COMPLAINTS.map((d, i) => {
    const reporter = DEMO_REPORTERS[i % DEMO_REPORTERS.length];
    const created = new Date(now - d.daysAgo * 86400000);
    const id = `CT-2026-${String(d.idNum).padStart(4, "0")}`;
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
      area: d.area,
      subcategory: d.subcategory,
      lat: d.lat,
      lng: d.lng,
      department: d.department,
      images: [],
      resolutionImages: [],
      createdAt: created.toISOString(),
      updatedAt: new Date(created.getTime() + (d.resolvedDays ? d.resolvedDays * 86400000 : 3600000)).toISOString(),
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
  const resolvedList = s.complaints.filter((c) => c.status === "Resolved");
  const avgResolutionDays = resolvedList.length ? Math.round((resolvedList.reduce((a, c) => a + (+new Date(c.updatedAt) - +new Date(c.createdAt)) / 86400000, 0) / resolvedList.length) * 10) / 10 : 0;
  return { total, resolved, inProgress, pending, resolutionRate: total ? Math.round((resolved / total) * 100) : 0, byCategory, byStatus, byDepartment, users: s.users.length, areasCovered: 10, departments: 7, avgResolutionDays, beingAddressed: total - resolved - s.complaints.filter((c) => c.status === "Rejected").length };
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
