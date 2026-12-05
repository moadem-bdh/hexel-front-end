// ROLE PERMISSIONS
// Admin and manager share the same management dashboard.
// - Admin: every permission, including "team.manage" (assigning roles).
// - Manager: same as the admin, minus money, settings and role management.
//   The admin can grant a manager any of the `grantablePermissions` one by one
//   (stored on the manager as `grantedPermissions`).
// Students sign up by themselves; every other role is assigned by an admin.
// The sidebar and the page guard in DashboardShell both read from here.

import type { Role } from "./types";

export type Permission =
  | "overview.revenue"
  | "courses.manage"
  | "enrollments.review"
  | "students.manage"
  | "instructors.manage"
  | "sessions.manage"
  | "resources.manage"
  | "assignments.manage"
  | "submissions.review"
  | "attendance.manage"
  | "announcements.publish"
  | "payments.manage"
  | "settings.manage"
  | "team.manage";

const allPermissions: Permission[] = [
  "overview.revenue",
  "courses.manage",
  "enrollments.review",
  "students.manage",
  "instructors.manage",
  "sessions.manage",
  "resources.manage",
  "assignments.manage",
  "submissions.review",
  "attendance.manage",
  "announcements.publish",
  "payments.manage",
  "settings.manage",
  "team.manage",
];

// What a manager can NOT see by default
const hiddenFromManager: Permission[] = ["payments.manage", "overview.revenue", "settings.manage", "team.manage"];

// What the admin may give back to an individual manager ("team.manage" stays admin-only)
export const grantablePermissions: { permission: Permission; label: string; description: string }[] = [
  { permission: "payments.manage", label: "Payments", description: "View and record student payments" },
  { permission: "overview.revenue", label: "Revenue figures", description: "See revenue and outstanding amounts on the overview" },
  { permission: "settings.manage", label: "Settings", description: "Change platform settings and reset demo data" },
];

export const rolePermissions: Record<Role, Permission[]> = {
  admin: allPermissions,
  manager: allPermissions.filter((permission) => !hiddenFromManager.includes(permission)),
  instructor: ["sessions.manage", "resources.manage", "assignments.manage", "submissions.review", "attendance.manage", "announcements.publish"],
  student: [],
};

// `granted`: extra permissions the admin gave this specific user (managers only)
export function can(role: Role | undefined, permission: Permission, granted: Permission[] = []) {
  if (!role) return false;
  if (rolePermissions[role].includes(permission)) return true;
  return role === "manager" && granted.includes(permission) && grantablePermissions.some((g) => g.permission === permission);
}

// Admin + manager: the roles that use the management dashboard
export function isManagement(role: Role | undefined) {
  return role === "manager" || role === "admin";
}

// Roles an admin can assign (students create their own account)
export const assignableRoles: Role[] = ["admin", "manager", "instructor"];
