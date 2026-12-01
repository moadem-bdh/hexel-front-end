# Hexel – Training School Platform (Frontend)

The public landing page of the training school, extended with a full training platform: course catalog, authentication, enrollment system, and student / instructor / admin dashboards.

**Frontend only.** All data is mock data and all authentication is a frontend demonstration. Nothing here is secure.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo accounts

| Role | Email | Password | What it shows |
| --- | --- | --- | --- |
| Student | `student@hexel.com` | `student123` | Approved (Web Development, UI/UX), pending (Mobile Apps), rejected (Video Editing) and completed (Logo & Branding) enrollments at the same time |
| New student | `new.student@hexel.com` | `student123` | A fresh account with no enrollments and no course access |
| Instructor | `instructor@hexel.com` | `instructor123` | Karim Haddad, assigned to Web Development and Mobile Apps only |
| Manager | `manager@hexel.com` | `manager123` | Management dashboard with everything, including Payments, Settings and revenue |
| Admin | `admin@hexel.com` | `admin123` | Same management dashboard, without Payments, Settings and revenue figures |

You can also create a student account from `/auth` (Sign Up tab). Changes are saved in your browser's localStorage. **Admin › Settings › Reset demo data** restores the original mock data.

## Routes

| Area | Routes |
| --- | --- |
| Public | `/` (landing page), `/courses`, `/courses/[courseId]` |
| Auth | `/auth` (login + sign up, supports `?redirect=` and `?mode=signup`), `/auth/forgot-password`, `/auth/reset-password` |
| Student | `/dashboard/student` + `enrollments`, `courses`, `courses/[courseId]`, `sessions`, `resources`, `assignments`, `attendance`, `announcements`, `certificates`, `profile` |
| Instructor | `/dashboard/instructor` + `courses`, `students`, `sessions`, `resources`, `assignments`, `submissions`, `attendance`, `announcements`, `profile` |
| Manager + Admin | `/dashboard/management` + `courses`, `enrollments`, `students`, `instructors`, `sessions`, `resources`, `assignments`, `submissions`, `attendance`, `announcements`, `payments`, `settings`, `profile` |

`/dashboard` sends a logged-in user to their own dashboard. Opening a dashboard while logged out redirects to `/auth` and returns afterwards. Opening another role's dashboard, or a management page your role has no permission for (for example `/dashboard/management/payments` as admin), shows "Access denied".

## Roles and permissions

There are four roles: **student**, **instructor**, **admin** and **manager**.

- Students and instructors each have their own dashboard.
- Managers and admins share the **management dashboard**. The manager sees everything. The admin sees a little less: no Payments, no Settings, and no revenue on the overview.
- Everything is configured in [src/data/permissions.ts](src/data/permissions.ts). To change what the admin can see, edit `hiddenFromAdmin`. The sidebar and the page guard both read from this file.
- As always, these frontend checks only shape the interface. The backend must enforce the same permissions.

## Dot graph card (available, not used)

[src/components/ui/dot-graph-card.tsx](src/components/ui/dot-graph-card.tsx) is a reusable dot-matrix chart. Light dots are the previous period and green dots the current one. It has hover tooltips and Week / Month / Quarter tabs. [src/lib/dotGraph.ts](src/lib/dotGraph.ts) builds its data from dated records, for example `buildDotDatasets(payments.map((p) => ({ date: p.date, value: p.amountPaid })))`. It isn't shown on any page at the moment.

## How to test the enrollment workflow

1. Log out (or use a private window) and open `/courses`. Search, filter by category and sort.
2. Open a course (for example **Web Development**) and click **Enroll Now**.
3. You are redirected to `/auth?redirect=/courses/c1?enroll=1`. Log in as `new.student@hexel.com` or create a new account.
4. You are sent back to the course and the enrollment dialog opens. Submit the request.
5. In **My Enrollments** the request shows as **Pending**. **My Courses** is still empty, and `/dashboard/student/courses/c1` shows "You don't have access".
6. Log out, log in as `admin@hexel.com` (or `manager@hexel.com`) and open **Enrollments** (pending tab). Click **Approve**, or **Reject** and enter a reason.
7. Log back in as the student:
   - **Approved:** the course appears in **My Courses**, and its sessions (with Google Meet links), resources and assignments become visible.
   - **Rejected:** **My Enrollments** shows the status and the reason, and the student can send a new request from the course page.

Other things to try:
- As admin, create a session or resource for Web Development and check that it appears for `student@hexel.com`.
- As the instructor, grade a submission and check that the student sees the grade and feedback.
- As admin, enable **Settings › Allow instructors to approve enrollments**. The instructor can then approve requests from **My Students**.

## Project structure

```
src/
├── app/                      # Routes (thin page files that render a view)
│   ├── (home)/courses/       # /courses and /courses/[courseId]
│   ├── auth/                 # /auth, /auth/forgot-password, /auth/reset-password
│   └── dashboard/            # student/, instructor/, management/ (manager + admin)
├── data/
│   ├── types.ts              # All data types
│   ├── mockData.ts           # CENTRALIZED MOCK DATA (all entities, consistent IDs)
│   ├── permissions.ts        # What each role can see (manager vs admin)
│   └── selectors.ts          # Read helpers + ACCESS RULES (only approved enrollments grant access)
├── services/
│   └── mockApi.ts            # Every backend call, wrapped in BACKEND INTEGRATION markers
├── contexts/
│   ├── PlatformContext.tsx   # Platform data + actions (calls mockApi, then updates state)
│   ├── AuthContext.tsx       # Demo login session
│   └── ToastContext.tsx      # Small success / error messages
├── components/
│   ├── ui/                   # Reusable UI: Button, Field, Modal, DataTable, StatusBadge, Tabs...
│   ├── dashboard/            # DashboardShell (sidebar + header), navigation, cards
│   ├── courses/              # CourseCard, EnrollPanel
│   └── forms/                # Course, session, resource, assignment, instructor, payment forms
├── views/
│   ├── courses/              # Public course pages
│   ├── auth/                 # Auth pages
│   └── dashboard/
│       ├── student/          # Student-only pages
│       ├── instructor/       # Instructor-only pages
│       ├── admin/            # Management pages (manager + admin)
│       └── shared/           # Pages used by instructors AND admins (sessions, resources...)
├── hooks/useStaffCourses.ts  # Admin: all courses / instructor: assigned courses
└── lib/                      # format, validation, persistentStore (localStorage)
```

## Mock data and backend integration

- **Mock data:** everything lives in [src/data/mockData.ts](src/data/mockData.ts). It covers 11 students, 5 instructors, 1 admin, 1 manager, 8 courses, 21 enrollments (all five statuses), sessions, resources, assignments, submissions, attendance, announcements, notifications, payments and groups. Dates are relative to today, so "upcoming" and "past" always make sense.
- **Backend markers:** every function that will call a backend is in [src/services/mockApi.ts](src/services/mockApi.ts). There are 27 functions (login, register, logout, password reset, profile, enrollments, courses, students, instructors, sessions, resource upload/download/delete, assignments, submissions, grading, attendance, announcements, notifications, payments, settings).
  - Only the mock logic is wrapped in `// BACKEND INTEGRATION START` and `// BACKEND INTEGRATION END`. To find all of them, search the project for `BACKEND INTEGRATION`.
  - `PlatformContext` calls these functions and then updates the local state, so replacing a function body with a real API call is enough.
- **Access rules:** the access rules live in [src/data/selectors.ts](src/data/selectors.ts). `getApprovedCourseIds` and `hasCourseAccess` are what every student page uses. Pending, rejected, cancelled and completed enrollments never grant access to sessions, meeting links or resources.

## Known limitations

- Authentication, file uploads and downloads, payments and emails are simulated. Downloads produce a small placeholder text file.
- Data is stored in the browser's localStorage, so it is not shared between browsers or devices.
- Certificates are printed with the browser's print dialog. No PDF is generated.
- The Google and GitHub buttons on the auth form are visual only.
- `src/app/(home)/trainings/page.jsx` is an empty file. `next build` fails until it exports a component or is removed.

---

# Project Specification – Training School Platform (Frontend Only)

The goal is a complete, functional frontend for the training school's website. The existing public landing page is already built. The platform extends the existing project with the training platform, dashboards, pages, and interactions described below.

**Important:** Before writing or modifying any code, inspect the existing project carefully and understand its structure, design, and coding conventions.

## 1. Inspect the Existing Projects First

The Portfolio repository is the reference for how code is organized and written.

Before starting:

- Inspect the current project's folder structure.
- Read `package.json` and identify the libraries already installed.
- Identify the framework, language, styling approach, routing system, and existing UI components.
- Inspect existing pages, layouts, reusable components, hooks, utilities, and naming conventions.
- Inspect the Portfolio repository and understand how components are structured, functions written, files organized, and styling handled.
- Follow the same coding style and level of simplicity wherever it makes sense.

Do not start coding immediately. First understand both projects.

**Do not unnecessarily change the existing project architecture or replace working code.**

## 2. General Design Requirements

The new platform must look like a natural extension of the existing website.

- Follow the existing website's colors, typography, spacing, borders, shadows, buttons, and overall visual identity.
- Keep the design consistent across all pages.
- Make everything responsive for desktop, tablet, and mobile.
- Build clean, modern, professional interfaces.
- Reuse existing components whenever possible.
- Use the icon library already installed in the project (`lucide-react`).
- Do not use emojis as interface icons.
- Do not install additional libraries unless genuinely necessary.
- Avoid unnecessary animations and complicated UI effects.

The dashboards should have a consistent sidebar, header, navigation, page layouts, tables, cards, forms, dialogs, and status indicators.

## 3. Frontend Only – Use Mock Data

Do not build the backend or connect to a database. Instead, create realistic mock data that allows testing the entire platform.

Organize mock data in a centralized location, for example `src/data/mockData.ts` (it may be split into multiple files if that makes the structure clearer).

Create realistic interconnected data for:

- Students
- Instructors
- Courses
- Enrollments
- Sessions
- Learning resources
- Assignments
- Submissions
- Attendance
- Announcements
- Notifications
- Payments

Use consistent IDs and relationships between these entities. For example, an enrollment must reference an existing student and an existing course; a session must reference an existing course and instructor.

Do not scatter random mock data throughout components. All pages should use the centralized mock data.

Where necessary, use local state to simulate actions and update the interface. For example, approving an enrollment should update its status and make the course appear in the student's active courses.

## 4. Backend Integration Markers – Very Important

Some functions will eventually require backend APIs, authentication, database operations, or file storage. These must be easy to find later so their mock implementations can be replaced with real backend calls.

Whenever a function will eventually communicate with a backend, surround **only** the backend-related logic with these exact comments:

```ts
// BACKEND INTEGRATION START

// Mock implementation for now.
// Replace this logic with the corresponding backend API call later.

// BACKEND INTEGRATION END
```

Example:

```ts
async function submitEnrollment(courseId: string) {
  // BACKEND INTEGRATION START

  // Simulate submitting an enrollment request.
  const enrollment = {
    id: "enrollment-001",
    courseId,
    status: "pending",
  };

  // BACKEND INTEGRATION END

  return enrollment;
}
```

Apply this approach to functions such as:

- Registering and logging in.
- Logging out.
- Submitting enrollment requests.
- Approving or rejecting enrollments.
- Creating, updating, or deleting courses.
- Managing students and instructors.
- Uploading learning resources.
- Creating sessions.
- Managing assignments and submissions.
- Recording attendance.
- Sending notifications.
- Managing payments.

**Do not wrap entire pages, components, or files in these comments.** Only mark the specific logic that will eventually be replaced by backend operations. Keep frontend-only logic outside these markers.

Mock authentication is not secure and must be clearly treated as a frontend demonstration.

## 5. Public Website

Preserve the existing landing page and its functionality, and add the following pages.

### Courses Page

Route: `/courses`

Display all available courses, including:

- Course cards.
- Course title and description.
- Course image.
- Category.
- Instructor.
- Duration.
- Price.
- Course status.
- Search functionality.
- Category filters.
- Sorting options.
- View Details button.

### Course Details Page

Route: `/courses/[courseId]` (or the equivalent routing convention used by the project).

Display:

- Course title.
- Course description.
- Cover image.
- Learning objectives.
- Course modules.
- Prerequisites.
- Duration.
- Schedule.
- Learning format.
- Instructor information.
- Price.
- Enrollment availability.

Include an **Enroll Now** button. When clicked:

- If the user is not logged in, redirect to the login or registration page.
- Preserve the selected course ID during the authentication process.
- After authentication, return the user to the selected course so they can submit their enrollment request.
- If the user is already authenticated, allow them to submit the enrollment request directly.

Do not automatically enroll someone just because they created an account.

## 6. Authentication Pages

Create:

- Login.
- Registration.
- Forgot password.
- Reset password interface if appropriate.

Registration collects basic information:

- Full name.
- Email.
- Phone number.
- Password.
- Confirm password.

For the frontend demonstration, simulate authentication using mock data. Keep authentication-related mock logic clearly marked for future backend integration.

A registered account does not automatically have access to any course.

## 7. Enrollment System – Core Functionality

This is one of the most important parts of the platform. The enrollment process works as follows:

1. A visitor browses the available courses.
2. They open a course's details.
3. They click Enroll Now.
4. They authenticate if they have not already done so.
5. They submit an enrollment request for that specific course.
6. The request receives a `pending` status.
7. The admin sees the request in the admin dashboard.
8. The admin approves or rejects it.
9. When approved, the student receives access to that course.
10. When rejected, the student sees the rejection status and reason.

Rules:

- Creating an account and enrolling in a course are two separate actions.
- A student can request enrollment in multiple courses.
- Every student-course combination has its own enrollment record.
- Each enrollment has its own status.
- A student might have one approved enrollment and another pending enrollment.
- Only approved enrollments grant access to course resources and sessions.
- A pending or rejected enrollment must never grant course access.

Enrollment statuses:

- Pending
- Approved
- Rejected
- Cancelled
- Completed

Create realistic mock scenarios demonstrating all these cases.

## 8. Student Dashboard

A complete student dashboard, accessible only through the simulated authenticated student experience.

Sidebar:

- Overview
- My Enrollments
- My Courses
- Sessions & Schedule
- Learning Resources
- Assignments
- Attendance
- Announcements
- Certificates
- My Profile

### Overview

- Welcome message.
- Number of active courses.
- Pending enrollment requests.
- Next scheduled session.
- Upcoming assignments.
- Attendance overview.
- Recent announcements.
- Recently added resources.

### My Enrollments

All enrollment requests belonging to the logged-in student:

- Course name.
- Request date.
- Enrollment status.
- Rejection reason when applicable.
- Link to course details.

### My Courses

Only courses for which the student has an approved enrollment. Each course has its own details page containing:

- Course information.
- Instructor.
- Modules.
- Schedule.
- Progress.
- Sessions.
- Resources.
- Assignments.

### Sessions & Schedule

Upcoming and previous sessions. Each session includes:

- Session title.
- Course.
- Instructor.
- Date.
- Start time.
- End time.
- Description.
- Google Meet link.
- Session status.

Provide a list or calendar-style view if appropriate.

Sessions are live and not recorded, so there is **no** video recordings section.

Only authorized students see the relevant session information and meeting links.

### Learning Resources

Very important. Students see resources associated with their approved courses, organized by:

- Course.
- Module.
- Resource type.

Supported resource types:

- PDF documents.
- PowerPoint presentations.
- ZIP files.
- Images.
- Documents.
- External links.

Each resource displays:

- Title.
- Description.
- File type.
- Upload date.
- File size when available.
- Download or open action.

Use mock file information and placeholder actions for now.

### Assignments

- Assignment title.
- Course.
- Description.
- Deadline.
- Submission status.
- Grade.
- Instructor feedback.

Provide a frontend submission interface where students can select a mock file and simulate submitting it.

### Attendance

Attendance history and statistics. Statuses:

- Present
- Absent
- Late
- Excused

### Announcements

Announcements relevant to the student's courses or to all students.

### Certificates

A certificate section with sample completed-course certificates.

### My Profile

The student can edit their basic profile information using mock state.

## 9. Instructor Dashboard

A separate instructor dashboard. An instructor only sees the courses assigned to them in the mock data.

Sidebar:

- Overview
- My Courses
- My Students
- Sessions
- Learning Resources
- Assignments
- Submissions
- Attendance
- Announcements
- My Profile

### Instructor functionality

Instructors can:

- View assigned courses.
- View students enrolled in their courses.
- View course enrollment statuses where appropriate.
- Create and manage sessions.
- Add Google Meet links.
- Upload or add learning resources.
- Organize resources by course and module.
- Create assignments.
- View student submissions.
- Provide grades and feedback.
- Record attendance.
- Publish course announcements.

Instructor permissions are separate from admin permissions. For example, instructors cannot approve student enrollment requests unless explicitly given that permission.

## 10. Admin Dashboard

A complete admin dashboard that manages the entire training platform.

Sidebar:

- Overview
- Courses
- Enrollments
- Students
- Instructors
- Sessions
- Learning Resources
- Assignments
- Submissions
- Attendance
- Announcements
- Payments
- Settings

### Admin Overview

Statistics:

- Total students.
- Active students.
- Total instructors.
- Total courses.
- Pending enrollments.
- Active sessions.
- Completed courses.
- Revenue or payment statistics (mock data).

Include recent activities and pending actions.

### Course Management

The admin can:

- View all courses.
- Create a course.
- Edit a course.
- Delete or archive a course.
- Publish or unpublish a course.
- Set its price.
- Set duration.
- Add prerequisites.
- Add learning objectives.
- Create and organize modules.
- Assign instructors.
- Control enrollment availability.

Use functional forms and dialogs.

### Enrollment Management

Display all enrollment requests with:

- Search.
- Filters.
- Status filters.
- Student information.
- Course information.
- Request date.
- Enrollment details.

The admin can:

- Open an enrollment request.
- Approve it.
- Reject it.
- Add a rejection reason.
- Change its status when appropriate.

When the admin approves an enrollment, the mock data is updated so the student immediately sees the course in My Courses. Access is granted only to the specific approved course.

### Student Management

Admins can:

- View all students.
- Search and filter students.
- View student profiles.
- View their enrollment history.
- View their active courses.
- View attendance.
- View payment information.
- Change account status.

### Instructor Management

Admins can:

- View instructors.
- Add instructors.
- Edit instructor information.
- Assign courses.
- View assigned courses.
- Activate or deactivate instructor accounts.

### Session Management

Admins can:

- Create sessions.
- Edit sessions.
- Cancel sessions.
- Reschedule sessions.
- Assign instructors.
- Select courses.
- Set dates and times.
- Add descriptions.
- Add Google Meet links.
- Manage attendance.

### Learning Resource Management

Admins can:

- Add resources.
- Edit resources.
- Delete resources.
- Select the associated course.
- Select the module.
- Add a title and description.
- Choose a resource type.
- Add a mock file or external URL.
- Publish or save as draft.

Resources are associated with specific courses and modules. Only approved students of the relevant course can access them.

### Assignment Management

Admins can:

- Create assignments.
- Edit assignments.
- Delete assignments.
- Assign them to courses.
- Set deadlines.
- View submissions.
- Review submissions.

### Attendance Management

Admins can view and manage attendance records for sessions and courses.

### Announcements

Admins can publish announcements targeting:

- All students.
- A specific course.
- A specific group.
- Instructors.

### Payments

A frontend payment-management section with mock data, displaying:

- Student.
- Course.
- Amount.
- Payment date.
- Payment method.
- Payment status.
- Outstanding balance.

No real payment provider is integrated.

## 11. Functional Requirements

Dashboards must not be static pages that only look good. The main interactions must actually work using mock data:

- Search filters results.
- Filters work.
- Forms validate input.
- Create actions add records.
- Edit actions update records.
- Delete actions remove records after confirmation.
- Approving an enrollment updates the student's course access.
- Rejecting an enrollment updates its status and shows the rejection reason.
- Creating a session makes it appear in the relevant dashboards.
- Adding a resource makes it appear for authorized students.
- Creating an assignment makes it visible to relevant students.
- Submitting an assignment updates its submission status.
- Recording attendance updates attendance records.
- Announcements appear for their intended audience.

Use local state and simple mock service functions. If persistence is useful, use an existing storage solution or `localStorage` where appropriate. Do not introduce unnecessary state-management libraries.

## 12. Code Quality and Organization

Follow the same coding style and organizational approach as the Portfolio repository. Prefer straightforward, readable code.

- Use reusable components.
- Keep components reasonably small.
- Avoid unnecessarily complicated abstractions.
- Avoid huge components containing the entire dashboard.
- Use clear and consistent naming.
- Separate mock data from UI components.
- Separate reusable UI elements from page-specific components.
- Reuse existing utilities and hooks.
- Keep functions simple and understandable.
- Avoid duplicated code.
- Use the existing TypeScript setup.
- Follow the existing routing and styling conventions.
- Do not add dependencies without a good reason.

Do not introduce an elaborate architecture that is difficult to understand or maintain.

## 13. Final Checks

After implementation:

1. Check that the existing landing page still works.
2. Check that all new routes work.
3. Check that navigation between dashboards works.
4. Test the enrollment workflow from beginning to end.
5. Test approval and rejection from the admin dashboard.
6. Confirm that approved students can see their courses.
7. Confirm that pending and rejected students cannot access course resources.
8. Test the main forms and interactions.
9. Check the responsive layout.
10. Check for TypeScript errors, console errors, and broken imports.

Then provide a short report explaining:

- What was implemented.
- Which files and folders were created.
- Which existing files were modified.
- How to test the enrollment workflow.
- Where the centralized mock data is located.
- Where the backend integration markers are located.
- Any features that remain incomplete.

---

## Final Instruction

Work inside the existing project. Do not rebuild the website from scratch.

**First inspect the existing project and the Portfolio repository. Then implement the platform step by step, preserving the existing design and coding conventions.**

Prioritize functionality, maintainability, and consistency over unnecessary complexity.
