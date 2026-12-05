"use client";

// PLATFORM CONTEXT
// Holds all the platform data (loaded from the centralized mock data) and the
// actions that change it. Each action calls the mock API (src/services/mockApi.ts)
// and then updates the local state. Data is saved to localStorage so the demo
// survives page reloads. Use "Reset demo data" in Admin > Settings to start over.

import { createContext, useContext, type PropsWithChildren } from "react";
import type {
  Admin,
  AttendanceStatus,
  Announcement,
  Assignment,
  CollectionKey,
  Course,
  EnrollmentStatus,
  Instructor,
  Manager,
  Payment,
  PlatformData,
  Resource,
  Session,
  Settings,
  Student,
} from "@/data/types";
import { createInitialData } from "@/data/mockData";
import { findById, getCourseStudents, getEnrollment } from "@/data/selectors";
import * as api from "@/services/mockApi";
import type { StaffRole } from "@/services/mockApi";
import type { Permission } from "@/data/permissions";
import { createPersistentStore, useHydrated } from "@/lib/persistentStore";

// Saved in localStorage under this key
const store = createPersistentStore<PlatformData>("hexel-platform-data-v2", createInitialData);
const setData = store.setState;

type Item<K extends CollectionKey> = PlatformData[K][number];

function usePlatformState() {
  const data = store.useStore();
  // false until the browser data has been read
  const hydrated = useHydrated();

  // ─── GENERIC LOCAL STATE HELPERS (frontend only) ───────────────────────

  function addItem<K extends CollectionKey>(key: K, item: Item<K>) {
    setData((prev) => ({ ...prev, [key]: [item, ...prev[key]] }));
  }

  function updateItem<K extends CollectionKey>(key: K, id: string, patch: Partial<Item<K>>) {
    setData((prev) => ({
      ...prev,
      [key]: (prev[key] as Item<K>[]).map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function removeItem(key: CollectionKey, id: string) {
    setData((prev) => ({ ...prev, [key]: (prev[key] as { id: string }[]).filter((item) => item.id !== id) }));
  }

  function notify(userId: string, title: string, message: string, link?: string) {
    addItem("notifications", api.sendNotification(userId, title, message, link));
  }

  // ─── ENROLLMENTS ───────────────────────────────────────────────────────

  async function requestEnrollment(studentId: string, courseId: string, note?: string) {
    const existing = getEnrollment(data, studentId, courseId);
    if (existing && !["rejected", "cancelled"].includes(existing.status)) {
      throw new Error("You already have an enrollment for this course.");
    }

    const fresh = await api.submitEnrollmentRequest(studentId, courseId, note);
    // One record per student + course: a rejected / cancelled one is re-opened
    if (existing) updateItem("enrollments", existing.id, { ...fresh, id: existing.id, rejectionReason: undefined, decidedAt: undefined });
    else addItem("enrollments", fresh);

    const student = findById(data.students, studentId);
    const course = findById(data.courses, courseId);
    [...data.admins, ...data.managers].forEach((admin) =>
      notify(admin.id, "New enrollment request", `${student?.fullName} requested ${course?.title}.`, "/dashboard/management/enrollments"),
    );
  }

  async function changeEnrollmentStatus(enrollmentId: string, status: EnrollmentStatus, reason?: string) {
    const enrollment = findById(data.enrollments, enrollmentId);
    if (!enrollment) return;
    const course = findById(data.courses, enrollment.courseId);

    const { patch } = await api.updateEnrollmentStatus(enrollmentId, status, reason);
    updateItem("enrollments", enrollmentId, patch);

    const messages: Record<EnrollmentStatus, string> = {
      approved: `You now have access to ${course?.title}.`,
      rejected: `${course?.title}: ${reason}`,
      cancelled: `Your enrollment in ${course?.title} was cancelled.`,
      completed: `Congratulations, you completed ${course?.title}!`,
      pending: `Your request for ${course?.title} is pending review.`,
    };
    notify(enrollment.studentId, `Enrollment ${status}`, messages[status], "/dashboard/student/enrollments");

    // Approving creates an unpaid payment record if there isn't one yet
    const hasPayment = data.payments.some((p) => p.studentId === enrollment.studentId && p.courseId === enrollment.courseId);
    if (status === "approved" && course && !hasPayment) {
      const payment = await api.savePayment({
        studentId: enrollment.studentId,
        courseId: course.id,
        total: course.price,
        amountPaid: 0,
        date: new Date().toISOString(),
        method: "Bank transfer",
        status: "pending",
      });
      addItem("payments", payment);
    }
  }

  // ─── COURSES ───────────────────────────────────────────────────────────

  async function saveCourse(input: Omit<Course, "id" | "createdAt">, id?: string) {
    const course = await api.saveCourse(input, id);
    if (id) updateItem("courses", id, { ...course, createdAt: findById(data.courses, id)?.createdAt });
    else addItem("courses", course);
  }

  async function deleteCourse(id: string) {
    await api.deleteCourse(id);
    removeItem("courses", id);
  }

  // ─── STUDENTS, INSTRUCTORS & PROFILE ───────────────────────────────────

  async function updateStudent(id: string, patch: Partial<Student>) {
    const result = await api.updateStudentAccount(id, patch);
    updateItem("students", id, result.patch);
  }

  async function saveInstructor(input: Omit<Instructor, "id" | "joinedAt" | "password">, id?: string) {
    const instructor = await api.saveInstructor(input, id);
    if (id) {
      const { password, joinedAt, ...rest } = instructor;
      void password;
      void joinedAt;
      updateItem("instructors", id, rest);
    } else addItem("instructors", instructor);
    return instructor;
  }

  async function assignCourseInstructor(courseId: string, instructorId: string) {
    const course = findById(data.courses, courseId);
    if (!course) return;
    const { id, createdAt, ...rest } = course;
    void createdAt;
    await saveCourse({ ...rest, instructorId }, id);
  }

  // ─── TEAM & ROLES (admin only) ─────────────────────────────────────────

  async function createStaffMember(input: Parameters<typeof api.createStaffAccount>[0]) {
    const user = await api.createStaffAccount(input);
    if (input.role === "instructor") addItem("instructors", user as Instructor);
    else if (input.role === "manager") addItem("managers", user as Manager);
    else addItem("admins", user as Admin);
    return user;
  }

  // Moves the account to another collection, keeping its id so notifications still match
  async function changeStaffRole(userId: string, from: StaffRole, to: StaffRole) {
    if (from === to) return;
    if (from === "instructor" && data.courses.some((c) => c.instructorId === userId)) {
      throw new Error("Reassign this instructor's courses before changing their role.");
    }
    if (from === "admin" && data.admins.length <= 1) throw new Error("The platform needs at least one admin.");
    const account = findById(data[`${from}s`], userId);
    if (!account) return;

    await api.changeUserRole(userId, from, to);
    const { specialty, grantedPermissions, ...base } = account as Admin & Partial<Instructor> & Partial<Manager>;
    void grantedPermissions;
    setData((prev) => {
      const next = { ...prev, [`${from}s`]: (prev[`${from}s`] as { id: string }[]).filter((u) => u.id !== userId) };
      if (to === "instructor") next.instructors = [{ ...base, specialty: specialty ?? "Not set" }, ...prev.instructors];
      else if (to === "manager") next.managers = [{ ...base, grantedPermissions: [] }, ...prev.managers];
      else next.admins = [base, ...prev.admins];
      return next;
    });
    notify(userId, "Your role changed", `An admin changed your role to ${to}. Sign in again to open your new dashboard.`);
  }

  async function setManagerPermissions(managerId: string, grantedPermissions: Permission[]) {
    await api.updateManagerPermissions(managerId, grantedPermissions);
    updateItem("managers", managerId, { grantedPermissions });
  }

  // ─── SESSIONS ──────────────────────────────────────────────────────────

  async function saveSession(input: Omit<Session, "id">, id?: string) {
    const session = await api.saveSession(input, id);
    if (id) updateItem("sessions", id, session);
    else addItem("sessions", session);

    const course = findById(data.courses, input.courseId);
    const action = id ? (input.status === "cancelled" ? "cancelled" : "updated") : "scheduled";
    getCourseStudents(data, input.courseId).forEach((student) =>
      notify(student.id, `Session ${action}`, `${course?.title}: ${input.title} on ${input.date}.`, "/dashboard/student/sessions"),
    );
  }

  // ─── RESOURCES ─────────────────────────────────────────────────────────

  async function saveResource(input: Omit<Resource, "id" | "uploadedAt">, file?: File, id?: string) {
    const resource = await api.uploadResource(input, file, id);
    if (id) updateItem("resources", id, resource);
    else addItem("resources", resource);
  }

  async function deleteResource(id: string) {
    await api.deleteResource(id);
    removeItem("resources", id);
  }

  // ─── ASSIGNMENTS & SUBMISSIONS ─────────────────────────────────────────

  async function saveAssignment(input: Omit<Assignment, "id" | "createdAt">, id?: string) {
    const assignment = await api.saveAssignment(input, id);
    if (id) updateItem("assignments", id, { ...assignment, createdAt: findById(data.assignments, id)?.createdAt });
    else {
      addItem("assignments", assignment);
      getCourseStudents(data, input.courseId).forEach((student) =>
        notify(student.id, "New assignment", `${input.title} is due on ${input.dueDate}.`, "/dashboard/student/assignments"),
      );
    }
  }

  async function deleteAssignment(id: string) {
    await api.deleteAssignment(id);
    removeItem("assignments", id);
    setData((prev) => ({ ...prev, submissions: prev.submissions.filter((s) => s.assignmentId !== id) }));
  }

  async function submitAssignment(assignmentId: string, studentId: string, file: File, comment?: string) {
    const assignment = findById(data.assignments, assignmentId);
    if (!assignment) return;
    const submission = await api.submitAssignment(assignment, studentId, file, comment);
    addItem("submissions", submission);

    const course = findById(data.courses, assignment.courseId);
    const student = findById(data.students, studentId);
    if (course) notify(course.instructorId, "New submission", `${student?.fullName} submitted ${assignment.title}.`, "/dashboard/instructor/submissions");
  }

  async function gradeSubmission(id: string, grade: number, feedback: string) {
    const result = await api.gradeSubmission(id, grade, feedback);
    updateItem("submissions", id, result.patch);

    const submission = findById(data.submissions, id);
    const assignment = findById(data.assignments, submission?.assignmentId);
    if (submission) notify(submission.studentId, "Assignment graded", `${assignment?.title}: ${grade}/${assignment?.maxGrade}.`, "/dashboard/student/assignments");
  }

  // ─── ATTENDANCE ────────────────────────────────────────────────────────

  async function saveAttendance(sessionId: string, statuses: Record<string, AttendanceStatus>) {
    const records = await api.recordAttendance(sessionId, statuses);
    setData((prev) => ({
      ...prev,
      attendance: [...records, ...prev.attendance.filter((r) => r.sessionId !== sessionId)],
    }));
  }

  // ─── ANNOUNCEMENTS & NOTIFICATIONS ─────────────────────────────────────

  async function publishAnnouncement(input: Omit<Announcement, "id" | "createdAt">) {
    const announcement = await api.publishAnnouncement(input);
    addItem("announcements", announcement);
  }

  async function deleteAnnouncement(id: string) {
    await api.deleteAnnouncement(id);
    removeItem("announcements", id);
  }

  async function markNotificationsRead(ids: string[]) {
    await api.markNotificationsRead(ids);
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)),
    }));
  }

  // ─── PAYMENTS & SETTINGS ───────────────────────────────────────────────

  async function savePayment(input: Omit<Payment, "id">, id?: string) {
    const payment = await api.savePayment(input, id);
    if (id) updateItem("payments", id, payment);
    else addItem("payments", payment);
  }

  async function saveSettings(settings: Settings) {
    const saved = await api.saveSettings(settings);
    setData((prev) => ({ ...prev, settings: saved }));
  }

  function resetDemoData() {
    setData(() => createInitialData());
  }

  return {
    data,
    hydrated,
    addItem,
    updateItem,
    requestEnrollment,
    changeEnrollmentStatus,
    saveCourse,
    deleteCourse,
    updateStudent,
    saveInstructor,
    assignCourseInstructor,
    createStaffMember,
    changeStaffRole,
    setManagerPermissions,
    saveSession,
    saveResource,
    deleteResource,
    saveAssignment,
    deleteAssignment,
    submitAssignment,
    gradeSubmission,
    saveAttendance,
    publishAnnouncement,
    deleteAnnouncement,
    markNotificationsRead,
    savePayment,
    saveSettings,
    resetDemoData,
  };
}

type PlatformContextType = ReturnType<typeof usePlatformState>;

export const PlatformContext = createContext<PlatformContextType | null>(null);

export function PlatformProvider({ children }: PropsWithChildren) {
  const value = usePlatformState();
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) throw new Error("usePlatform must be used inside PlatformProvider");
  return context;
}
