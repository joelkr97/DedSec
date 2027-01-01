export function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days > 0) return `${days}d ago`;
  const hours = Math.floor(diff / 3600000);
  if (hours > 0) return `${hours}h ago`;
  return "just now";
}

export const STATUS_COLORS: Record<string, string> = {
  Submitted: "bg-[#1d6fe0]/10 text-[#1d6fe0]",
  "Under Review": "bg-[#b45309]/10 text-[#b45309]",
  Verified: "bg-[#0e7490]/10 text-[#0e7490]",
  Assigned: "bg-[#7c3aed]/10 text-[#7c3aed]",
  "In Progress": "bg-[#d97706]/10 text-[#d97706]",
  Resolved: "bg-[#178a50]/10 text-[#178a50]",
  Rejected: "bg-[#c62f3b]/10 text-[#c62f3b]",
  Reopened: "bg-[#c2410c]/10 text-[#c2410c]",
};

export const PRIORITY_COLORS: Record<string, string> = {
  Low: "bg-[#5b6b7e]/10 text-[#5b6b7e]",
  Medium: "bg-[#1d6fe0]/10 text-[#1d6fe0]",
  High: "bg-[#b45309]/10 text-[#b45309]",
  Urgent: "bg-[#c62f3b]/10 text-[#c62f3b]",
};
export const STATUS_DOTS: Record<string, string> = {
  Submitted: "#1d6fe0", "Under Review": "#b45309", Verified: "#0e7490", Assigned: "#7c3aed",
  "In Progress": "#d97706", Resolved: "#178a50", Rejected: "#c62f3b", Reopened: "#c2410c",
};
