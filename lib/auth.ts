import { cookies } from "next/headers";
import { getUserFromToken, publicUser } from "./store";
import { isSuperAdminEmail, Role, User } from "./types";

export const SESSION_COOKIE = "civictrack_session";

export function sessionUser(): User | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const u = getUserFromToken(token);
  return u ? publicUser(u) : null;
}

/** Server-side role check. Never trust role information sent by the client. */
export function requireRole(user: User | null, roles: Role[]): user is User {
  return !!user && roles.includes(user.role);
}

export function isSuperAdmin(user: User | null): boolean {
  return !!user && user.role === "super_admin" && isSuperAdminEmail(user.email);
}

/**
 * Guards a user-management action. Returns an error string, or null if allowed.
 * The Super Admin can never be demoted, suspended or deleted by anyone,
 * and no user may change their own role.
 */
export function guardUserChange(actor: User | null, target: User, changes: { role?: Role; suspended?: boolean; delete?: boolean }): string | null {
  if (!actor) return "Not signed in.";
  if (actor.role !== "super_admin" && actor.role !== "admin") return "Admin access required.";
  if (target.email.toLowerCase() === "joelkazhudadiyil@gmail.com" || target.role === "super_admin") {
    return "The Super Admin account is protected and cannot be demoted, suspended or deleted.";
  }
  if (actor.id === target.id && changes.role && changes.role !== target.role) {
    return "You cannot change your own role.";
  }
  if (actor.role === "admin" && changes.role === "super_admin") {
    return "Only the Super Admin can grant Super Admin privileges.";
  }
  if (actor.role === "admin" && target.role === "admin" && (changes.role || changes.delete)) {
    return "An administrator cannot change or delete another administrator. Ask the Super Admin.";
  }
  return null;
}
