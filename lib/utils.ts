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
  Submitted: "bg-[#5ea9f5]/10 text-[#5ea9f5]",
  "Under Review": "bg-[#f59e0b]/10 text-[#f59e0b]",
  Verified: "bg-[#2dd4bf]/10 text-[#2dd4bf]",
  Assigned: "bg-[#a78bfa]/10 text-[#a78bfa]",
  "In Progress": "bg-[#fb923c]/10 text-[#fb923c]",
  Resolved: "bg-[#2fbf71]/10 text-[#2fbf71]",
  Rejected: "bg-[#f26d6d]/10 text-[#f26d6d]",
  Reopened: "bg-[#fb7185]/10 text-[#fb7185]",
};

export const PRIORITY_COLORS: Record<string, string> = {
  Low: "bg-[#9db2c8]/10 text-[#9db2c8]",
  Medium: "bg-[#5ea9f5]/10 text-[#5ea9f5]",
  High: "bg-[#f59e0b]/10 text-[#f59e0b]",
  Urgent: "bg-[#f26d6d]/10 text-[#f26d6d]",
};
export const STATUS_DOTS: Record<string, string> = {
  Submitted: "#5ea9f5", "Under Review": "#f59e0b", Verified: "#2dd4bf", Assigned: "#a78bfa",
  "In Progress": "#fb923c", Resolved: "#2fbf71", Rejected: "#f26d6d", Reopened: "#fb7185",
};
