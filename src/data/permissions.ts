// ROLE PERMISSIONS
// Manager and admin share the same management dashboard.
// The manager has every permission; the admin sees a little less.
// Change the lists below to decide who sees what: the sidebar and the
// page guard in DashboardShell both read from here.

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
  | "settings.manage";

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
];

// What the admin can NOT see compared to the manager
const hiddenFromAdmin: Permission[] = ["payments.manage", "settings.manage", "overview.revenue"];

export const rolePermissions: Record<Role, Permission[]> = {
  manager: allPermissions,
  admin: allPermissions.filter((permission) => !hiddenFromAdmin.includes(permission)),
  instructor: ["sessions.manage", "resources.manage", "assignments.manage", "submissions.review", "attendance.manage", "announcements.publish"],
  student: [],
};

export function can(role: Role | undefined, permission: Permission) {
  return !!role && rolePermissions[role].includes(permission);
}

// Manager + admin: the roles that use the management dashboard
export function isManagement(role: Role | undefined) {
  return role === "manager" || role === "admin";
}
