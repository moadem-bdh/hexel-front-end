// Read-only helpers that answer questions about the data
// ("which courses can this student access?", "what's the next session?", ...).
// Access rules live here so every page applies them the same way.

import type {
  Assignment,
  AttendanceRecord,
  Payment,
  EnrollmentStatus,
  PlatformData,
  Role,
  Session,
  Student,
  Submission,
  User,
} from "./types";
import { todayString } from "@/lib/format";

// ─── LOOKUPS ─────────────────────────────────────────────────────────────

export function findById<T extends { id: string }>(list: T[], id?: string) {
  return list.find((item) => item.id === id);
}

export function getUser(data: PlatformData, userId: string, role: Role): User | undefined {
  if (role === "student") return findById(data.students, userId);
  if (role === "instructor") return findById(data.instructors, userId);
  if (role === "manager") return findById(data.managers, userId);
  return findById(data.admins, userId);
}

export function getModuleTitle(data: PlatformData, courseId: string, moduleId?: string) {
  return findById(data.courses, courseId)?.modules.find((m) => m.id === moduleId)?.title ?? "General";
}

// ─── ENROLLMENT & ACCESS RULES ───────────────────────────────────────────

export function getStudentEnrollments(data: PlatformData, studentId: string) {
  return data.enrollments.filter((e) => e.studentId === studentId);
}

export function getEnrollment(data: PlatformData, studentId: string, courseId: string) {
  return data.enrollments.find((e) => e.studentId === studentId && e.courseId === courseId);
}

// ONLY approved enrollments grant access to sessions, links and resources.
export function getApprovedCourseIds(data: PlatformData, studentId: string) {
  return getStudentEnrollments(data, studentId)
    .filter((e) => e.status === "approved")
    .map((e) => e.courseId);
}

export function hasCourseAccess(data: PlatformData, studentId: string, courseId: string) {
  return getApprovedCourseIds(data, studentId).includes(courseId);
}

export function getCourseStudents(
  data: PlatformData,
  courseId: string,
  statuses: EnrollmentStatus[] = ["approved"],
) {
  return data.enrollments
    .filter((e) => e.courseId === courseId && statuses.includes(e.status))
    .map((e) => findById(data.students, e.studentId))
    .filter((student): student is Student => Boolean(student));
}

export function getInstructorCourses(data: PlatformData, instructorId: string) {
  return data.courses.filter((c) => c.instructorId === instructorId);
}

export function getPublicCourses(data: PlatformData) {
  return data.courses.filter((c) => c.status === "published");
}

// ─── SESSIONS ────────────────────────────────────────────────────────────

export function isUpcoming(session: Session) {
  const today = todayString();
  return session.date > today || (session.date === today && session.status === "scheduled");
}

export function sortByDate(sessions: Session[], direction: "asc" | "desc" = "asc") {
  return [...sessions].sort((a, b) => {
    const diff = `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`);
    return direction === "asc" ? diff : -diff;
  });
}

export function getStudentSessions(data: PlatformData, studentId: string) {
  const courseIds = getApprovedCourseIds(data, studentId);
  return data.sessions.filter((s) => courseIds.includes(s.courseId));
}

export function getNextSession(sessions: Session[]) {
  return sortByDate(sessions.filter((s) => isUpcoming(s) && s.status === "scheduled"))[0];
}

export function getCourseProgress(data: PlatformData, courseId: string) {
  const courseSessions = data.sessions.filter((s) => s.courseId === courseId && s.status !== "cancelled");
  if (courseSessions.length === 0) return 0;
  const done = courseSessions.filter((s) => s.status === "completed").length;
  return Math.round((done / courseSessions.length) * 100);
}

// ─── RESOURCES & ASSIGNMENTS ─────────────────────────────────────────────

export function getStudentResources(data: PlatformData, studentId: string) {
  const courseIds = getApprovedCourseIds(data, studentId);
  return data.resources.filter((r) => courseIds.includes(r.courseId) && r.status === "published");
}

export function getStudentAssignments(data: PlatformData, studentId: string) {
  const courseIds = getApprovedCourseIds(data, studentId);
  return data.assignments.filter((a) => courseIds.includes(a.courseId));
}

export function getSubmission(data: PlatformData, assignmentId: string, studentId: string) {
  return data.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
}

export type AssignmentState = "graded" | "submitted" | "late" | "overdue" | "not-submitted";

export function getAssignmentState(assignment: Assignment, submission?: Submission): AssignmentState {
  if (submission) return submission.status;
  return assignment.dueDate < todayString() ? "overdue" : "not-submitted";
}

// ─── ATTENDANCE ──────────────────────────────────────────────────────────

export function getAttendanceStats(records: AttendanceRecord[]) {
  const count = (status: AttendanceRecord["status"]) => records.filter((r) => r.status === status).length;
  const present = count("present");
  const late = count("late");
  const total = records.length;

  return {
    total,
    present,
    late,
    absent: count("absent"),
    excused: count("excused"),
    // Late still counts as attended
    rate: total === 0 ? 0 : Math.round(((present + late) / total) * 100),
  };
}

// ─── ANNOUNCEMENTS ───────────────────────────────────────────────────────

export function getStudentAnnouncements(data: PlatformData, studentId: string) {
  const courseIds = getApprovedCourseIds(data, studentId);
  const groupIds = data.groups.filter((g) => g.studentIds.includes(studentId)).map((g) => g.id);

  return data.announcements
    .filter(
      (a) =>
        a.audience === "all-students" ||
        (a.audience === "course" && courseIds.includes(a.courseId!)) ||
        (a.audience === "group" && groupIds.includes(a.groupId!)),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getInstructorAnnouncements(data: PlatformData, instructorId: string) {
  const courseIds = getInstructorCourses(data, instructorId).map((c) => c.id);

  return data.announcements
    .filter(
      (a) =>
        a.audience === "instructors" ||
        a.authorId === instructorId ||
        (a.audience === "course" && courseIds.includes(a.courseId!)),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getAudienceLabel(data: PlatformData, audience: string, courseId?: string, groupId?: string) {
  if (audience === "all-students") return "All students";
  if (audience === "instructors") return "Instructors";
  if (audience === "course") return findById(data.courses, courseId)?.title ?? "Course";
  return findById(data.groups, groupId)?.name ?? "Group";
}

// ─── PAYMENTS ────────────────────────────────────────────────────────────

export function outstandingOf(payment: Payment) {
  return payment.status === "refunded" ? 0 : payment.total - payment.amountPaid;
}
