/**
 * Role-based access control. ADMIN always has full access. Other staff roles get a
 * narrower, role-appropriate slice of the admin CMS — enforced here at the section level
 * (which sidebar links + pages a role can reach), matching the roles/permissions structure
 * requested (Manager, Agent, Sales, Support).
 *
 * Honest scope note: every admin API route is still gated to ADMIN-only for now (the safe
 * default). This module defines the *intended* per-role access and enforces it at the page
 * level for staff roles that have dedicated views. Extending every individual API route to
 * enforce these same rules is real remaining work — see RECOVERY_STATUS.md.
 */

export type StaffRole = "ADMIN" | "MANAGER" | "AGENT" | "SALES" | "SUPPORT";

export const ADMIN_SECTIONS = [
  "dashboard",
  "bookings",
  "packages",
  "destinations",
  "hotels",
  "coupons",
  "blog",
  "gallery",
  "homepage",
  "users",
  "corporate",
  "support",
  "newsletter",
  "forms",
  "visa",
  "experiences",
] as const;

export type AdminSection = (typeof ADMIN_SECTIONS)[number];

const ROLE_ACCESS: Record<StaffRole, AdminSection[]> = {
  ADMIN: [...ADMIN_SECTIONS],
  MANAGER: [
    "dashboard", "bookings", "packages", "destinations", "hotels", "coupons",
    "blog", "gallery", "homepage", "corporate", "support", "visa", "experiences",
  ],
  AGENT: ["dashboard", "bookings", "corporate", "support", "visa"],
  SALES: ["dashboard", "corporate", "newsletter", "forms"],
  SUPPORT: ["dashboard", "support", "forms"],
};

export function canAccessSection(role: string, section: AdminSection): boolean {
  const access = ROLE_ACCESS[role as StaffRole];
  return access ? access.includes(section) : false;
}

export function isStaffRole(role: string): role is StaffRole {
  return role in ROLE_ACCESS;
}

/** For use in API routes: returns true if this role may act on this admin section. */
export function requireStaffAccess(role: string | undefined, section: AdminSection): boolean {
  if (!role) return false;
  return canAccessSection(role, section);
}
