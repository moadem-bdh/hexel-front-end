// MOCK API
// Every function here will talk to a real backend later.
// Only the code between the BACKEND INTEGRATION markers has to be replaced.
// The PlatformContext calls these functions and then updates the local state.
//
// IMPORTANT: authentication here is a FRONTEND DEMONSTRATION ONLY.
// Passwords are compared in the browser and nothing is secure.

import type {
  Admin,
  AttendanceRecord,
  AttendanceStatus,
  Announcement,
  Assignment,
  AuthSession,
  Course,
  Enrollment,
  EnrollmentStatus,
  Instructor,
  Manager,
  Notification,
  Payment,
  PlatformData,
  Resource,
  Role,
  Session,
  Settings,
  Student,
  Submission,
} from "@/data/types";
import { createId, todayString } from "@/lib/format";
import type { Permission } from "@/data/permissions";

// Simulated network latency, used inside the mock blocks only
const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));
const now = () => new Date().toISOString();

// ─── AUTHENTICATION ──────────────────────────────────────────────────────

export async function loginUser(data: PlatformData, email: string, password: string): Promise<AuthSession> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const accounts: { role: Role; list: { id: string; email: string; password: string; status: string }[] }[] = [
    { role: "student", list: data.students },
    { role: "instructor", list: data.instructors },
    { role: "admin", list: data.admins },
    { role: "manager", list: data.managers },
  ];
  let session: AuthSession | null = null;
  for (const { role, list } of accounts) {
    const user = list.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user && user.password === password) {
      if (user.status !== "active") throw new Error("This account is not active. Please contact the school.");
      session = { userId: user.id, role };
    }
  }
  if (!session) throw new Error("Wrong email or password");

  // BACKEND INTEGRATION END

  return session;
}

export async function registerStudent(
  data: PlatformData,
  input: { fullName: string; email: string; phone: string; password: string },
): Promise<Student> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const taken = [...data.students, ...data.instructors, ...data.admins, ...data.managers].some(
    (u) => u.email.toLowerCase() === input.email.toLowerCase(),
  );
  if (taken) throw new Error("An account with this email already exists");
  const student: Student = { ...input, id: createId("s"), status: "active", joinedAt: now() };

  // BACKEND INTEGRATION END

  // A new account never gets course access: no enrollment is created here.
  return student;
}

export async function logoutUser() {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait(150);

  // BACKEND INTEGRATION END
}

export async function requestPasswordReset(email: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // A real backend would email a reset link containing a token.
  await wait();
  const token = `demo-${btoa(email).slice(0, 12)}`;

  // BACKEND INTEGRATION END

  return token;
}

export async function resetPassword(data: PlatformData, email: string, password: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const role: Role | undefined = data.students.some((u) => u.email === email)
    ? "student"
    : data.instructors.some((u) => u.email === email)
      ? "instructor"
      : data.admins.some((u) => u.email === email)
        ? "admin"
        : data.managers.some((u) => u.email === email)
          ? "manager"
          : undefined;
  if (!role) throw new Error("No account found for this email");

  // BACKEND INTEGRATION END

  return { role, email, password };
}

export async function updateProfile<T>(role: Role, userId: string, patch: T) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return { role, userId, patch };
}

// ─── ENROLLMENTS ─────────────────────────────────────────────────────────

export async function submitEnrollmentRequest(studentId: string, courseId: string, note?: string): Promise<Enrollment> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const enrollment: Enrollment = {
    id: createId("e"),
    studentId,
    courseId,
    note,
    status: "pending",
    requestedAt: now(),
  };

  // BACKEND INTEGRATION END

  return enrollment;
}

export async function updateEnrollmentStatus(enrollmentId: string, status: EnrollmentStatus, rejectionReason?: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const patch: Partial<Enrollment> = {
    status,
    decidedAt: now(),
    rejectionReason: status === "rejected" ? rejectionReason : undefined,
  };

  // BACKEND INTEGRATION END

  return { id: enrollmentId, patch };
}

// ─── COURSES ─────────────────────────────────────────────────────────────

export async function saveCourse(input: Omit<Course, "id" | "createdAt">, id?: string): Promise<Course> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const course: Course = { ...input, id: id ?? createId("c"), createdAt: now() };

  // BACKEND INTEGRATION END

  return course;
}

export async function deleteCourse(id: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return id;
}

// ─── STUDENTS & INSTRUCTORS ──────────────────────────────────────────────

export async function updateStudentAccount(id: string, patch: Partial<Student>) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return { id, patch };
}

export async function saveInstructor(input: Omit<Instructor, "id" | "joinedAt" | "password">, id?: string): Promise<Instructor> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // A real backend would send an invitation email instead of setting a password.
  await wait();
  const instructor: Instructor = { ...input, id: id ?? createId("i"), joinedAt: now(), password: "instructor123" };

  // BACKEND INTEGRATION END

  return instructor;
}

// ─── TEAM & ROLES (admin only) ───────────────────────────────────────────

export type StaffRole = "admin" | "manager" | "instructor";

export const demoPasswords: Record<StaffRole, string> = {
  admin: "admin123",
  manager: "manager123",
  instructor: "instructor123",
};

export async function createStaffAccount(input: {
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  specialty?: string;
}): Promise<Admin | Manager | Instructor> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // A real backend would send an invitation email instead of setting a password.
  await wait();
  const { role, specialty, ...rest } = input;
  const prefix = { admin: "a", manager: "mg", instructor: "i" }[role];
  const base = { ...rest, id: createId(prefix), status: "active" as const, joinedAt: now(), password: demoPasswords[role] };
  const user = role === "instructor" ? { ...base, specialty: specialty || "Not set" } : role === "manager" ? { ...base, grantedPermissions: [] } : base;

  // BACKEND INTEGRATION END

  return user;
}

export async function changeUserRole(userId: string, from: StaffRole, to: StaffRole) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return { userId, from, to };
}

export async function updateManagerPermissions(managerId: string, grantedPermissions: Permission[]) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait(200);

  // BACKEND INTEGRATION END

  return { managerId, grantedPermissions };
}

// ─── SESSIONS ────────────────────────────────────────────────────────────

export async function saveSession(input: Omit<Session, "id">, id?: string): Promise<Session> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const session: Session = { ...input, id: id ?? createId("ses") };

  // BACKEND INTEGRATION END

  return session;
}

// ─── LEARNING RESOURCES ──────────────────────────────────────────────────

export async function uploadResource(input: Omit<Resource, "id" | "uploadedAt">, file?: File, id?: string): Promise<Resource> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // A real backend would upload `file` to storage and return its URL.
  await wait();
  const resource: Resource = {
    ...input,
    id: id ?? createId("r"),
    uploadedAt: now(),
    fileName: file?.name ?? input.fileName,
    fileSize: file?.size ?? input.fileSize,
  };

  // BACKEND INTEGRATION END

  return resource;
}

export async function downloadResource(resource: Resource) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // A real backend would return a signed download URL for the stored file.
  const content = `Mock file for "${resource.title}".\nReal files will be served by the backend storage.`;
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));

  // BACKEND INTEGRATION END

  const link = document.createElement("a");
  link.href = url;
  link.download = `${resource.fileName ?? resource.title}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function deleteResource(id: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return id;
}

// ─── ASSIGNMENTS & SUBMISSIONS ───────────────────────────────────────────

export async function saveAssignment(input: Omit<Assignment, "id" | "createdAt">, id?: string): Promise<Assignment> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const assignment: Assignment = { ...input, id: id ?? createId("as"), createdAt: now() };

  // BACKEND INTEGRATION END

  return assignment;
}

export async function deleteAssignment(id: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return id;
}

export async function submitAssignment(
  assignment: Assignment,
  studentId: string,
  file: File,
  comment?: string,
): Promise<Submission> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // A real backend would upload the file and store the submission.
  await wait();
  const submission: Submission = {
    id: createId("sub"),
    assignmentId: assignment.id,
    studentId,
    fileName: file.name,
    comment,
    submittedAt: now(),
    status: todayString() > assignment.dueDate ? "late" : "submitted",
  };

  // BACKEND INTEGRATION END

  return submission;
}

export async function gradeSubmission(id: string, grade: number, feedback: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const patch: Partial<Submission> = { grade, feedback, status: "graded" };

  // BACKEND INTEGRATION END

  return { id, patch };
}

// ─── ATTENDANCE ──────────────────────────────────────────────────────────

export async function recordAttendance(sessionId: string, statuses: Record<string, AttendanceStatus>): Promise<AttendanceRecord[]> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const records: AttendanceRecord[] = Object.entries(statuses).map(([studentId, status]) => ({
    id: `att-${sessionId}-${studentId}`,
    sessionId,
    studentId,
    status,
  }));

  // BACKEND INTEGRATION END

  return records;
}

// ─── ANNOUNCEMENTS & NOTIFICATIONS ───────────────────────────────────────

export async function publishAnnouncement(input: Omit<Announcement, "id" | "createdAt">): Promise<Announcement> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();
  const announcement: Announcement = { ...input, id: createId("an"), createdAt: now() };

  // BACKEND INTEGRATION END

  return announcement;
}

export async function deleteAnnouncement(id: string) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return id;
}

export function sendNotification(userId: string, title: string, message: string, link?: string): Notification {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // In production the backend creates notifications (and may send emails / push).
  const notification: Notification = { id: createId("n"), userId, title, message, link, read: false, createdAt: now() };

  // BACKEND INTEGRATION END

  return notification;
}

export async function markNotificationsRead(ids: string[]) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait(100);

  // BACKEND INTEGRATION END

  return ids;
}

// ─── PAYMENTS ────────────────────────────────────────────────────────────

export async function savePayment(input: Omit<Payment, "id">, id?: string): Promise<Payment> {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  // No real payment provider is connected.
  await wait();
  const payment: Payment = { ...input, id: id ?? createId("p") };

  // BACKEND INTEGRATION END

  return payment;
}

// ─── SETTINGS ────────────────────────────────────────────────────────────

export async function saveSettings(settings: Settings) {
  // BACKEND INTEGRATION START

  // Mock implementation for now.
  // Replace this logic with the corresponding backend API call later.
  await wait();

  // BACKEND INTEGRATION END

  return settings;
}
