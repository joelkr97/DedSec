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

// Exact demonstration records from the original in-app CivicTrack
// (same titles, dates, statuses and photos as the PPT/report screenshots).
const DEMO_COMPLAINTS: Array<{
  title: string; description: string; category: string; priority: Complaint["priority"];
  status: ComplaintStatus; address: string; area: string; subcategory: string;
  lat: number; lng: number; created: string; department?: string; resolvedDays?: number;
  idNum: number; landmark?: string; image?: string; staff?: string;
}> = [
  { idNum: 10, title: "Entire residential stretch without lights", description: "Six consecutive streetlights on our street are off. The road is used by many residents returning late from the metro and feels unsafe.", category: "Streetlight Problems", subcategory: "Entire stretch dark", priority: "Medium", status: "Submitted", address: "4th Phase main road", area: "Yelahanka", landmark: "Near the water tank", lat: 13.1007, lng: 77.5963, created: "2026-12-07", image: "streetlight" },
  { idNum: 3, title: "Garbage pile growing for five days near the market", description: "Waste has not been collected for five days and the pile now blocks half the service road. Stray dogs scatter it every night and the smell is unbearable for nearby shops.", category: "Garbage and Sanitation", subcategory: "Garbage pile", priority: "High", status: "Submitted", address: "Main Road, near Hope Farm signal", area: "Whitefield", landmark: "Beside the vegetable market", lat: 12.9698, lng: 77.75, created: "2026-12-06", image: "garbage" },
  { idNum: 4, title: "Drain choked with silt, sewage on the lane", description: "The roadside drain is fully choked with silt and plastic. Sewage water is flowing across the lane and entering ground-floor shops during peak hours.", category: "Drainage and Sewage", subcategory: "Blocked drain", priority: "Medium", status: "Under Review", address: "9th Main, 4th Block", area: "Jayanagar", landmark: "Near the community hall", lat: 12.9308, lng: 77.5838, created: "2026-12-05", image: "drain" },
  { idNum: 5, title: "Water main burst flooding the service road", description: "A main pipeline has burst and water is gushing several feet into the air. The service road is flooded, traffic is diverted and a huge amount of treated water is being wasted.", category: "Water Supply", subcategory: "Burst main", priority: "Urgent", status: "In Progress", address: "Outer Ring Road service lane", area: "Hebbal", landmark: "Below the flyover ramp", lat: 13.0451, lng: 77.5921, created: "2026-12-04", department: "Water Supply" },
  { idNum: 12, title: "Very low water pressure for two weeks", description: "Water pressure has dropped so much that first-floor homes get almost no supply during morning hours. The whole street is affected.", category: "Water Supply", subcategory: "Low pressure", priority: "Medium", status: "Under Review", address: "Varthur Kodi residential layout", area: "Whitefield", landmark: "Near the overhead tank", lat: 12.956, lng: 77.737, created: "2026-12-04" },
  { idNum: 2, title: "Streetlight pole damaged, stretch is pitch dark", description: "The streetlight fixture is hanging loose with exposed wires and has not worked for a week. The footpath is completely dark after 7 pm and pedestrians feel unsafe.", category: "Streetlight Problems", subcategory: "Light not working", priority: "High", status: "Assigned", address: "100 Feet Road, near the metro pillar", area: "Indiranagar", landmark: "Next to the bus stop", lat: 12.9784, lng: 77.6408, created: "2026-12-03", department: "Electrical & Streetlighting", staff: "Arun Shetty", image: "streetlight" },
  { idNum: 7, title: "Traffic signal dark at a busy junction", description: "All signal heads at the junction have been dark since yesterday morning. Vehicles are crossing without control and there have been two near-misses with pedestrians.", category: "Traffic and Road Safety", subcategory: "Signal not working", priority: "High", status: "Assigned", address: "MG Road – Brigade Road junction", area: "MG Road", landmark: "Corner of the metro station", lat: 12.9758, lng: 77.6063, created: "2026-12-02", department: "Traffic Engineering", image: "traffic" },
  { idNum: 1, title: "Deep waterlogged potholes near the junction", description: "Multiple deep potholes have opened up across both lanes after the rain. Two-wheelers are skidding and water hides the depth completely. This needs urgent patching before someone is seriously hurt.", category: "Roads and Potholes", subcategory: "Pothole", priority: "Urgent", status: "In Progress", address: "80 Feet Road, near Sony World junction", area: "Koramangala", landmark: "Opposite the petrol pump", lat: 12.9352, lng: 77.6245, created: "2026-12-01", department: "Roads & Infrastructure", staff: "Ramesh Kumar", image: "pothole" },
  { idNum: 14, title: "Construction debris dumped on the footpath", description: "Debris from a nearby construction site has been dumped across the footpath, forcing pedestrians onto the road.", category: "Garbage and Sanitation", subcategory: "Illegal dumping", priority: "Medium", status: "Assigned", address: "Church Street end", area: "MG Road", landmark: "Near the parking entrance", lat: 12.974, lng: 77.607, created: "2026-11-30", department: "Solid Waste Management", staff: "Sunita Patil", image: "garbage" },
  { idNum: 6, title: "Park bench slats broken and dangerous", description: "Two slats of the bench near the walking track are broken with sharp edges. Senior citizens use this bench every morning; it should be repaired or removed.", category: "Public Property Damage", subcategory: "Broken bench", priority: "Low", status: "Verified", address: "Sankey Tank park, west entrance", area: "Malleshwaram", landmark: "Near the walking track", lat: 13.0035, lng: 77.5643, created: "2026-11-29", department: "Parks & Public Property", image: "property" },
  { idNum: 13, title: "Broken road divider near the underpass", description: "A section of the median divider is broken and vehicles are taking illegal U-turns through the gap, causing congestion and risk.", category: "Traffic and Road Safety", subcategory: "Broken divider", priority: "Medium", status: "Rejected", address: "Bellary Road, near the underpass", area: "Hebbal", landmark: "Underpass entry", lat: 13.038, lng: 77.591, created: "2026-11-27", department: "Traffic Engineering", image: "traffic" },
  { idNum: 9, title: "Overflowing bins at the bus stand", description: "Both public bins at the bus stand overflow every day by noon. Waste spreads onto the footpath where passengers wait.", category: "Garbage and Sanitation", subcategory: "Overflowing bin", priority: "Medium", status: "Resolved", address: "Dr Rajkumar Road bus stand", area: "Rajajinagar", landmark: "In front of the ticket counter", lat: 12.9915, lng: 77.555, created: "2026-11-19", department: "Solid Waste Management", staff: "Sunita Patil", resolvedDays: 6, image: "garbage" },
  { idNum: 8, title: "Road surface crumbling near the school gate", description: "The asphalt near the school gate has crumbled into loose gravel. Children crossing here slip frequently, especially when it rains.", category: "Roads and Potholes", subcategory: "Broken road surface", priority: "High", status: "Resolved", address: "Phase 1 main road, near the school", area: "Electronic City", landmark: "School main gate", lat: 12.8452, lng: 77.6602, created: "2026-11-16", department: "Roads & Infrastructure", staff: "Ramesh Kumar", resolvedDays: 6, image: "pothole" },
  { idNum: 11, title: "Sewage overflow returned after repair", description: "The manhole repaired last month is overflowing again. Sewage is pooling at the junction and the smell reaches nearby homes. Requesting a permanent fix this time.", category: "Drainage and Sewage", subcategory: "Sewage overflow", priority: "High", status: "Reopened", address: "5th Block, near the park corner", area: "Koramangala", landmark: "Park corner junction", lat: 12.934, lng: 77.619, created: "2026-11-07", department: "Drainage & Sewerage", image: "drain" },
  { idNum: 15, title: "Pothole cluster at the signal", description: "A cluster of potholes at the signal slows traffic and damages vehicles turning right.", category: "Roads and Potholes", subcategory: "Pothole", priority: "Medium", status: "Resolved", address: "CMH Road junction", area: "Indiranagar", landmark: "Signal corner", lat: 12.979, lng: 77.636, created: "2026-09-26", department: "Roads & Infrastructure", staff: "Ramesh Kumar", resolvedDays: 7, image: "pothole" },
  { idNum: 16, title: "Flickering streetlight through the night", description: "The streetlight outside our building flickers all night and sometimes stays off for hours.", category: "Streetlight Problems", subcategory: "Flickering light", priority: "Low", status: "Resolved", address: "30th Cross, 4th Block", area: "Jayanagar", landmark: "Opposite the library", lat: 12.929, lng: 77.582, created: "2026-08-27", department: "Electrical & Streetlighting", staff: "Arun Shetty", resolvedDays: 7, image: "streetlight" },
  { idNum: 17, title: "Collection vehicle skipping our street", description: "The waste collection vehicle has skipped our street three days in a row while covering neighbouring streets.", category: "Garbage and Sanitation", subcategory: "Missed collection", priority: "Medium", status: "Resolved", address: "Kempapura main road", area: "Hebbal", landmark: "Near the temple", lat: 13.052, lng: 77.598, created: "2026-07-29", department: "Solid Waste Management", staff: "Sunita Patil", resolvedDays: 6, image: "garbage" },
  { idNum: 18, title: "Waterlogging at the underpass after rain", description: "The underpass floods within minutes of rain, stranding two-wheelers and blocking the route for hours.", category: "Drainage and Sewage", subcategory: "Waterlogging", priority: "High", status: "Resolved", address: "Hope Farm underpass", area: "Whitefield", landmark: "Underpass centre", lat: 12.965, lng: 77.745, created: "2026-06-27", department: "Drainage & Sewerage", resolvedDays: 8, image: "drain" },
];

function seed(store: Store) {
  store.complaints = DEMO_COMPLAINTS.map((d, i) => {
    const reporter = DEMO_REPORTERS[i % DEMO_REPORTERS.length];
    const created = new Date(`${d.created}T16:05:13.914Z`);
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
      landmark: d.landmark,
      assignedTo: d.staff,
      images: d.image ? [`/images/${d.image}.jpg`] : [],
      resolutionImages: d.status === "Resolved" ? [d.category === "Garbage and Sanitation" ? "/images/cleaning.jpg" : "/images/repaired.jpg"] : [],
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
