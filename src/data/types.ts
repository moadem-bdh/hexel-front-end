// TYPES OF THE PLATFORM DATA (DATA STRUCTURE)

import type { Permission } from "./permissions";

export type Role = "student" | "instructor" | "admin" | "manager";
export type AccountStatus = "active" | "inactive" | "suspended";

// USERS
type BaseUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  // Demo only: never store plain passwords in a real application.
  password: string;
  status: AccountStatus;
  joinedAt: string;
  bio?: string;
};

export type Student = BaseUser & { city?: string };
export type Instructor = BaseUser & { specialty: string };
export type Admin = BaseUser;
// grantedPermissions: extra access the admin gave this manager (e.g. payments)
export type Manager = BaseUser & { grantedPermissions?: Permission[] };

export type User = Student | Instructor | Admin | Manager;

// COURSES
export type CourseStatus = "published" | "draft" | "archived";
export type LearningFormat = "Online live" | "In person" | "Hybrid";
export type CourseLevel = "Beginner" | "Intermediate" | "Advanced" | "All levels";

export type CourseModule = {
  id: string;
  title: string;
  description: string;
};

export type Course = {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  image: string;
  category: string;
  level: CourseLevel;
  instructorId: string;
  duration: string;
  price: number;
  status: CourseStatus;
  enrollmentOpen: boolean;
  capacity: number;
  format: LearningFormat;
  schedule: string;
  startDate: string;
  objectives: string[];
  prerequisites: string[];
  modules: CourseModule[];
  createdAt: string;
};

// ENROLLMENTS
export type EnrollmentStatus = "pending" | "approved" | "rejected" | "cancelled" | "completed";

export type Enrollment = {
  id: string;
  studentId: string;
  courseId: string;
  status: EnrollmentStatus;
  requestedAt: string;
  decidedAt?: string;
  rejectionReason?: string;
  note?: string;
};

// SESSIONS (live only, no recordings)
export type SessionStatus = "scheduled" | "completed" | "cancelled";

export type Session = {
  id: string;
  courseId: string;
  instructorId: string;
  moduleId?: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  meetLink: string;
  status: SessionStatus;
};

// LEARNING RESOURCES
export type ResourceType = "pdf" | "pptx" | "zip" | "image" | "doc" | "link";
export type ResourceStatus = "published" | "draft";

export type Resource = {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  description: string;
  type: ResourceType;
  fileName?: string;
  fileSize?: number; // bytes
  url?: string;
  uploadedAt: string;
  status: ResourceStatus;
};

// ASSIGNMENTS & SUBMISSIONS
export type Assignment = {
  id: string;
  courseId: string;
  moduleId?: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  maxGrade: number;
  createdAt: string;
};

export type SubmissionStatus = "submitted" | "late" | "graded";

export type Submission = {
  id: string;
  assignmentId: string;
  studentId: string;
  fileName: string;
  comment?: string;
  submittedAt: string;
  status: SubmissionStatus;
  grade?: number;
  feedback?: string;
};

// ATTENDANCE
export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type AttendanceRecord = {
  id: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
};

// ANNOUNCEMENTS & NOTIFICATIONS
export type AnnouncementAudience = "all-students" | "course" | "group" | "instructors";

export type Announcement = {
  id: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  courseId?: string;
  groupId?: string;
  authorId: string;
  authorRole: Role;
  createdAt: string;
};

export type Notification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
};

export type Group = {
  id: string;
  name: string;
  studentIds: string[];
};

// PAYMENTS
export type PaymentStatus = "paid" | "partial" | "pending" | "refunded";
export type PaymentMethod = "Card" | "Bank transfer" | "Cash";

export type Payment = {
  id: string;
  studentId: string;
  courseId: string;
  total: number;
  amountPaid: number;
  date: string;
  method: PaymentMethod;
  status: PaymentStatus;
};

// SETTINGS
export type Settings = {
  schoolName: string;
  supportEmail: string;
  // Permission: lets instructors approve / reject enrollments in their own courses.
  instructorsCanApprove: boolean;
};

export type PlatformData = {
  students: Student[];
  instructors: Instructor[];
  admins: Admin[];
  managers: Manager[];
  courses: Course[];
  enrollments: Enrollment[];
  sessions: Session[];
  resources: Resource[];
  assignments: Assignment[];
  submissions: Submission[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  notifications: Notification[];
  payments: Payment[];
  groups: Group[];
  settings: Settings;
};

export type CollectionKey = Exclude<keyof PlatformData, "settings">;

export type AuthSession = {
  userId: string;
  role: Role;
};
