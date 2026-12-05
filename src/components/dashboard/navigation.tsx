import type { ReactNode } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileCheck,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  NotebookPen,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import type { Role } from "@/data/types";
import type { Permission } from "@/data/permissions";

// `permission`: the item (and its page) is only available to roles that have it
export type NavItem = { label: string; href: string; icon: ReactNode; permission?: Permission };

const icon = "size-4.5";
const S = "/dashboard/student";
const I = "/dashboard/instructor";
const M = "/dashboard/management";

const studentItems: NavItem[] = [
  { label: "Overview", href: S, icon: <LayoutDashboard className={icon} /> },
  { label: "My Enrollments", href: `${S}/enrollments`, icon: <ClipboardList className={icon} /> },
  { label: "My Courses", href: `${S}/courses`, icon: <BookOpen className={icon} /> },
  { label: "Sessions & Schedule", href: `${S}/sessions`, icon: <CalendarDays className={icon} /> },
  { label: "Learning Resources", href: `${S}/resources`, icon: <FolderOpen className={icon} /> },
  { label: "Assignments", href: `${S}/assignments`, icon: <NotebookPen className={icon} /> },
  { label: "Attendance", href: `${S}/attendance`, icon: <ClipboardCheck className={icon} /> },
  { label: "Announcements", href: `${S}/announcements`, icon: <Megaphone className={icon} /> },
  { label: "Certificates", href: `${S}/certificates`, icon: <Award className={icon} /> },
  { label: "My Profile", href: `${S}/profile`, icon: <UserRound className={icon} /> },
];

const instructorItems: NavItem[] = [
  { label: "Overview", href: I, icon: <LayoutDashboard className={icon} /> },
  { label: "My Courses", href: `${I}/courses`, icon: <BookOpen className={icon} /> },
  { label: "My Students", href: `${I}/students`, icon: <Users className={icon} /> },
  { label: "Sessions", href: `${I}/sessions`, icon: <CalendarDays className={icon} /> },
  { label: "Learning Resources", href: `${I}/resources`, icon: <FolderOpen className={icon} /> },
  { label: "Assignments", href: `${I}/assignments`, icon: <NotebookPen className={icon} /> },
  { label: "Submissions", href: `${I}/submissions`, icon: <FileCheck className={icon} /> },
  { label: "Attendance", href: `${I}/attendance`, icon: <ClipboardCheck className={icon} /> },
  { label: "Announcements", href: `${I}/announcements`, icon: <Megaphone className={icon} /> },
  { label: "My Profile", href: `${I}/profile`, icon: <UserRound className={icon} /> },
];

// Shared by admins and managers, filtered with src/data/permissions.ts
const managementItems: NavItem[] = [
  { label: "Overview", href: M, icon: <LayoutDashboard className={icon} /> },
  { label: "Courses", href: `${M}/courses`, icon: <BookOpen className={icon} />, permission: "courses.manage" },
  { label: "Enrollments", href: `${M}/enrollments`, icon: <ClipboardList className={icon} />, permission: "enrollments.review" },
  { label: "Students", href: `${M}/students`, icon: <GraduationCap className={icon} />, permission: "students.manage" },
  { label: "Instructors", href: `${M}/instructors`, icon: <Users className={icon} />, permission: "instructors.manage" },
  { label: "Sessions", href: `${M}/sessions`, icon: <CalendarDays className={icon} />, permission: "sessions.manage" },
  { label: "Learning Resources", href: `${M}/resources`, icon: <FolderOpen className={icon} />, permission: "resources.manage" },
  { label: "Assignments", href: `${M}/assignments`, icon: <NotebookPen className={icon} />, permission: "assignments.manage" },
  { label: "Submissions", href: `${M}/submissions`, icon: <FileCheck className={icon} />, permission: "submissions.review" },
  { label: "Attendance", href: `${M}/attendance`, icon: <ClipboardCheck className={icon} />, permission: "attendance.manage" },
  { label: "Announcements", href: `${M}/announcements`, icon: <Megaphone className={icon} />, permission: "announcements.publish" },
  { label: "Payments", href: `${M}/payments`, icon: <CreditCard className={icon} />, permission: "payments.manage" },
  { label: "Team & Roles", href: `${M}/team`, icon: <ShieldCheck className={icon} />, permission: "team.manage" },
  { label: "Settings", href: `${M}/settings`, icon: <Settings className={icon} />, permission: "settings.manage" },
  { label: "My Profile", href: `${M}/profile`, icon: <UserRound className={icon} /> },
];

// Sidebar links for each role (before permission filtering)
export const navigation: Record<Role, NavItem[]> = {
  student: studentItems,
  instructor: instructorItems,
  admin: managementItems,
  manager: managementItems,
};

export const roleLabels: Record<Role, string> = {
  student: "Student",
  instructor: "Instructor",
  admin: "Administrator",
  manager: "Manager",
};
