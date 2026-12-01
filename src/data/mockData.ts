// CENTRALIZED MOCK DATA
// Every page of the platform reads from this file (through PlatformContext).
// IDs are consistent between entities: an enrollment always points to an existing
// student + course, a session to an existing course + instructor, and so on.
// Dates are relative to "today" so upcoming / past items always make sense.

import type {
  Admin,
  Announcement,
  Assignment,
  AttendanceRecord,
  AttendanceStatus,
  Course,
  Enrollment,
  Group,
  Instructor,
  Manager,
  Notification,
  Payment,
  PlatformData,
  Resource,
  ResourceType,
  Session,
  Student,
  Submission,
} from "./types";

// DATE HELPERS (local to the mock data)
function day(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const date = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${date}`;
}

function stamp(offset: number, time = "10:00") {
  return new Date(`${day(offset)}T${time}:00`).toISOString();
}

// ─── USERS ────────────────────────────────────────────────────────────────

export const admins: Admin[] = [
  {
    id: "a1",
    fullName: "Hexel Admin",
    email: "admin@hexel.com",
    phone: "+213 550 00 00 01",
    password: "admin123",
    status: "active",
    joinedAt: stamp(-400),
  },
];

export const managers: Manager[] = [
  {
    id: "mg1",
    fullName: "Hexel Manager",
    email: "manager@hexel.com",
    phone: "+213 550 00 00 02",
    password: "manager123",
    status: "active",
    joinedAt: stamp(-420),
  },
];

export const instructors: Instructor[] = [
  {
    id: "i1",
    fullName: "Karim Haddad",
    email: "instructor@hexel.com",
    phone: "+213 550 11 22 33",
    password: "instructor123",
    status: "active",
    joinedAt: stamp(-380),
    specialty: "Full-stack development",
    bio: "Senior web engineer with 10 years of experience building products with React and Node.js.",
  },
  {
    id: "i2",
    fullName: "Lina Morel",
    email: "lina.morel@hexel.com",
    phone: "+213 550 22 33 44",
    password: "instructor123",
    status: "active",
    joinedAt: stamp(-350),
    specialty: "Product & brand design",
    bio: "Product designer who has led design teams for agencies and SaaS startups.",
  },
  {
    id: "i3",
    fullName: "Yacine Belkacem",
    email: "yacine.belkacem@hexel.com",
    phone: "+213 550 33 44 55",
    password: "instructor123",
    status: "active",
    joinedAt: stamp(-300),
    specialty: "Video production & robotics",
    bio: "Filmmaker and maker. Teaches editing, motion and hands-on robotics.",
  },
  {
    id: "i4",
    fullName: "Sofia Martins",
    email: "sofia.martins@hexel.com",
    phone: "+213 550 44 55 66",
    password: "instructor123",
    status: "active",
    joinedAt: stamp(-250),
    specialty: "Digital marketing & data",
    bio: "Growth marketer turned data analyst. Loves turning numbers into decisions.",
  },
  {
    id: "i5",
    fullName: "Omar Rahmani",
    email: "omar.rahmani@hexel.com",
    phone: "+213 550 55 66 77",
    password: "instructor123",
    status: "inactive",
    joinedAt: stamp(-200),
    specialty: "Electronics",
    bio: "Electronics engineer. Currently on leave.",
  },
];

export const students: Student[] = [
  { id: "s1", fullName: "Amina Bensalem", email: "student@hexel.com", phone: "+213 661 10 20 30", password: "student123", status: "active", joinedAt: stamp(-120), city: "Algiers", bio: "Aspiring front-end developer." },
  { id: "s2", fullName: "Yanis Kaci", email: "yanis.kaci@mail.com", phone: "+213 661 20 30 40", password: "student123", status: "active", joinedAt: stamp(-90), city: "Oran" },
  { id: "s3", fullName: "Nour Haddadi", email: "nour.haddadi@mail.com", phone: "+213 661 30 40 50", password: "student123", status: "active", joinedAt: stamp(-85), city: "Constantine" },
  { id: "s4", fullName: "Lucas Bernard", email: "lucas.bernard@mail.com", phone: "+213 661 40 50 60", password: "student123", status: "active", joinedAt: stamp(-80), city: "Algiers" },
  { id: "s5", fullName: "Meriem Saadi", email: "meriem.saadi@mail.com", phone: "+213 661 50 60 70", password: "student123", status: "active", joinedAt: stamp(-75), city: "Blida" },
  { id: "s6", fullName: "Adam Ferhat", email: "adam.ferhat@mail.com", phone: "+213 661 60 70 80", password: "student123", status: "active", joinedAt: stamp(-70), city: "Tizi Ouzou" },
  { id: "s7", fullName: "Ines Larbi", email: "ines.larbi@mail.com", phone: "+213 661 70 80 90", password: "student123", status: "active", joinedAt: stamp(-150), city: "Annaba" },
  { id: "s8", fullName: "Rayan Toumi", email: "rayan.toumi@mail.com", phone: "+213 661 80 90 10", password: "student123", status: "active", joinedAt: stamp(-60), city: "Setif" },
  { id: "s9", fullName: "Sarah Mansouri", email: "sarah.mansouri@mail.com", phone: "+213 661 90 10 20", password: "student123", status: "inactive", joinedAt: stamp(-55), city: "Bejaia" },
  { id: "s10", fullName: "Walid Amrani", email: "walid.amrani@mail.com", phone: "+213 662 10 20 30", password: "student123", status: "suspended", joinedAt: stamp(-50), city: "Oran" },
  { id: "s11", fullName: "Hana Djebbar", email: "new.student@hexel.com", phone: "+213 662 20 30 40", password: "student123", status: "active", joinedAt: stamp(-2), city: "Algiers", bio: "Fresh account with no enrollments yet." },
];

// ─── COURSES ──────────────────────────────────────────────────────────────

function modules(courseId: string, list: [string, string][]) {
  return list.map(([title, description], index) => ({
    id: `${courseId}-m${index + 1}`,
    title,
    description,
  }));
}

export const courses: Course[] = [
  {
    id: "c1",
    title: "Web Development",
    shortDescription: "Build real websites and apps with HTML, CSS, JavaScript, React and Node.js.",
    description:
      "A hands-on program that takes you from your first HTML page to a deployed full-stack application. Every week mixes live sessions, guided exercises and a small project so you leave with a real portfolio.",
    image: "/assets/images/about-test-1.png",
    category: "Development",
    level: "Beginner",
    instructorId: "i1",
    duration: "12 weeks",
    price: 450,
    status: "published",
    enrollmentOpen: true,
    capacity: 20,
    format: "Online live",
    schedule: "Mon & Thu, 18:00 – 20:00",
    startDate: day(-30),
    objectives: [
      "Write semantic HTML and responsive CSS",
      "Understand modern JavaScript and the DOM",
      "Build interactive interfaces with React",
      "Create a REST API with Node.js and Express",
      "Deploy a full-stack project online",
    ],
    prerequisites: ["Basic computer skills", "A laptop with internet access"],
    modules: modules("c1", [
      ["HTML & CSS Foundations", "Structure, layout, Flexbox and Grid."],
      ["JavaScript Essentials", "Variables, functions, arrays, the DOM and events."],
      ["React", "Components, state, effects and routing."],
      ["Node.js & APIs", "Express, REST, databases and deployment."],
    ]),
    createdAt: stamp(-60),
  },
  {
    id: "c2",
    title: "UI/UX Design",
    shortDescription: "Research, wireframe and design interfaces that people actually enjoy using.",
    description:
      "Learn the full product design process: user research, information architecture, wireframes, visual design and prototyping in Figma. You will finish with two complete case studies.",
    image: "/assets/images/about-test-2.png",
    category: "Design",
    level: "Beginner",
    instructorId: "i2",
    duration: "8 weeks",
    price: 380,
    status: "published",
    enrollmentOpen: true,
    capacity: 16,
    format: "Hybrid",
    schedule: "Tue & Sat, 10:00 – 12:00",
    startDate: day(-25),
    objectives: [
      "Run user interviews and build personas",
      "Create wireframes and user flows",
      "Design consistent interfaces with a design system",
      "Prototype and test your designs",
    ],
    prerequisites: ["No design experience required", "Free Figma account"],
    modules: modules("c2", [
      ["Design Thinking & Research", "Interviews, personas and problem framing."],
      ["Wireframing & Flows", "Low-fidelity layouts and user journeys."],
      ["Visual Design", "Typography, color, grids and components."],
      ["Prototyping & Testing", "Interactive prototypes and usability tests."],
    ]),
    createdAt: stamp(-55),
  },
  {
    id: "c3",
    title: "Logo & Branding",
    shortDescription: "Create memorable logos and full brand identities, from first sketch to final files.",
    description:
      "Discover how strong brands are built. You will design logos, choose type and color systems, and package everything in a professional brand guideline.",
    image: "/assets/images/about-test-3.png",
    category: "Design",
    level: "All levels",
    instructorId: "i2",
    duration: "6 weeks",
    price: 250,
    status: "published",
    enrollmentOpen: true,
    capacity: 18,
    format: "Online live",
    schedule: "Wed, 18:00 – 20:30",
    startDate: day(-100),
    objectives: [
      "Understand brand strategy",
      "Sketch and vectorize logo concepts",
      "Build color and typography systems",
      "Deliver a brand guideline",
    ],
    prerequisites: ["Adobe Illustrator or a free alternative"],
    modules: modules("c3", [
      ["Brand Strategy", "Positioning, values and audience."],
      ["Logo Design", "Sketching, grids and vector work."],
      ["Identity System", "Color, type and imagery."],
      ["Brand Guidelines", "Packaging and presenting the identity."],
    ]),
    createdAt: stamp(-130),
  },
  {
    id: "c4",
    title: "Mobile Apps",
    shortDescription: "Take your web skills further and ship cross-platform apps to both stores.",
    description:
      "Use React Native to build mobile apps for iOS and Android. Covers navigation, native features, data storage and publishing.",
    image: "/assets/images/hero-image.png",
    category: "Development",
    level: "Intermediate",
    instructorId: "i1",
    duration: "10 weeks",
    price: 520,
    status: "published",
    enrollmentOpen: true,
    capacity: 15,
    format: "Online live",
    schedule: "Tue & Fri, 18:30 – 20:30",
    startDate: day(-20),
    objectives: [
      "Build screens with React Native",
      "Handle navigation and state",
      "Use device features like camera and location",
      "Publish an app to the stores",
    ],
    prerequisites: ["JavaScript and React basics", "Completed Web Development or equivalent"],
    modules: modules("c4", [
      ["React Native Basics", "Core components and styling."],
      ["Navigation & State", "Stacks, tabs and global state."],
      ["Native Features", "Camera, location and storage."],
      ["Publishing", "Builds, testing and store release."],
    ]),
    createdAt: stamp(-50),
  },
  {
    id: "c5",
    title: "Video Editing",
    shortDescription: "Cut, color and tell stories with video, from short reels to full productions.",
    description:
      "Learn editing in DaVinci Resolve: cutting, sound, color grading and exporting for every platform.",
    image: "/assets/images/about-test-3.png",
    category: "Media",
    level: "Beginner",
    instructorId: "i3",
    duration: "6 weeks",
    price: 280,
    status: "published",
    enrollmentOpen: true,
    capacity: 12,
    format: "In person",
    schedule: "Sat, 14:00 – 17:00",
    startDate: day(-15),
    objectives: [
      "Edit a story with rhythm",
      "Mix sound and music",
      "Color grade footage",
      "Export for social media and YouTube",
    ],
    prerequisites: ["A laptop able to run DaVinci Resolve"],
    modules: modules("c5", [
      ["Editing Basics", "Timeline, cuts and transitions."],
      ["Sound", "Mixing dialogue, music and effects."],
      ["Color", "Correction and grading."],
      ["Delivery", "Formats and export settings."],
    ]),
    createdAt: stamp(-45),
  },
  {
    id: "c6",
    title: "Digital Marketing",
    shortDescription: "Learn social media, ads and analytics to grow a brand and measure what works.",
    description:
      "A practical marketing course covering content, social media, paid ads, email and analytics, with a real campaign as the final project.",
    image: "/assets/images/about-test-1.png",
    category: "Marketing",
    level: "All levels",
    instructorId: "i4",
    duration: "8 weeks",
    price: 320,
    status: "published",
    enrollmentOpen: true,
    capacity: 25,
    format: "Online live",
    schedule: "Mon & Wed, 19:00 – 20:30",
    startDate: day(-28),
    objectives: [
      "Plan a content strategy",
      "Run paid campaigns on social platforms",
      "Measure results with analytics",
      "Build an email funnel",
    ],
    prerequisites: ["None"],
    modules: modules("c6", [
      ["Marketing Foundations", "Audience, positioning and funnels."],
      ["Social Media & Content", "Planning and producing content."],
      ["Paid Ads", "Campaign setup and budgets."],
      ["Analytics", "Tracking, KPIs and reporting."],
    ]),
    createdAt: stamp(-58),
  },
  {
    id: "c7",
    title: "Robotics Fundamentals",
    shortDescription: "Build and program your first robots with Arduino, sensors and motors.",
    description:
      "From circuits to autonomous robots. Learn electronics basics, Arduino programming and mechanical assembly in a hands-on lab.",
    image: "/assets/images/hero-image.png",
    category: "Engineering",
    level: "Beginner",
    instructorId: "i3",
    duration: "10 weeks",
    price: 600,
    status: "published",
    enrollmentOpen: false,
    capacity: 10,
    format: "In person",
    schedule: "Sun, 09:00 – 12:00",
    startDate: day(45),
    objectives: [
      "Understand basic electronics",
      "Program an Arduino",
      "Read sensors and drive motors",
      "Build an autonomous robot",
    ],
    prerequisites: ["Curiosity and basic math"],
    modules: modules("c7", [
      ["Electronics", "Circuits, components and safety."],
      ["Arduino", "Programming microcontrollers."],
      ["Sensors & Motors", "Inputs and outputs."],
      ["Final Robot", "Assembly and competition."],
    ]),
    createdAt: stamp(-10),
  },
  {
    id: "c8",
    title: "Python for Data Analysis",
    shortDescription: "Clean, analyse and visualise data with Python, pandas and notebooks.",
    description: "Draft course: content is still being prepared by the instructor.",
    image: "/assets/images/about-test-2.png",
    category: "Data",
    level: "Intermediate",
    instructorId: "i4",
    duration: "8 weeks",
    price: 420,
    status: "draft",
    enrollmentOpen: false,
    capacity: 20,
    format: "Online live",
    schedule: "To be announced",
    startDate: day(70),
    objectives: ["Use pandas for data cleaning", "Build charts", "Present insights"],
    prerequisites: ["Basic Python"],
    modules: modules("c8", [
      ["Python Refresher", "Syntax and notebooks."],
      ["pandas", "DataFrames and cleaning."],
    ]),
    createdAt: stamp(-5),
  },
];

// ─── ENROLLMENTS (every status is represented) ───────────────────────────

export const enrollments: Enrollment[] = [
  // Demo student Amina (s1): approved, completed, pending and rejected at the same time
  { id: "e1", studentId: "s1", courseId: "c1", status: "approved", requestedAt: stamp(-40), decidedAt: stamp(-38) },
  { id: "e2", studentId: "s1", courseId: "c2", status: "approved", requestedAt: stamp(-30), decidedAt: stamp(-29) },
  { id: "e3", studentId: "s1", courseId: "c3", status: "completed", requestedAt: stamp(-110), decidedAt: stamp(-108) },
  { id: "e4", studentId: "s1", courseId: "c4", status: "pending", requestedAt: stamp(-2) },
  { id: "e5", studentId: "s1", courseId: "c5", status: "rejected", requestedAt: stamp(-20), decidedAt: stamp(-18), rejectionReason: "This in-person cohort is full. Please apply for the next session." },
  // Other students
  { id: "e6", studentId: "s2", courseId: "c1", status: "pending", requestedAt: stamp(-1), note: "I already know some HTML." },
  { id: "e7", studentId: "s2", courseId: "c6", status: "approved", requestedAt: stamp(-35), decidedAt: stamp(-33) },
  { id: "e8", studentId: "s3", courseId: "c1", status: "approved", requestedAt: stamp(-39), decidedAt: stamp(-38) },
  { id: "e9", studentId: "s3", courseId: "c2", status: "pending", requestedAt: stamp(-3) },
  { id: "e10", studentId: "s4", courseId: "c1", status: "approved", requestedAt: stamp(-41), decidedAt: stamp(-38) },
  { id: "e11", studentId: "s4", courseId: "c4", status: "approved", requestedAt: stamp(-25), decidedAt: stamp(-22) },
  { id: "e12", studentId: "s5", courseId: "c2", status: "approved", requestedAt: stamp(-31), decidedAt: stamp(-29) },
  { id: "e13", studentId: "s5", courseId: "c6", status: "cancelled", requestedAt: stamp(-34), decidedAt: stamp(-26), note: "Cancelled by the student (schedule conflict)." },
  { id: "e14", studentId: "s6", courseId: "c5", status: "approved", requestedAt: stamp(-19), decidedAt: stamp(-17) },
  { id: "e15", studentId: "s6", courseId: "c1", status: "rejected", requestedAt: stamp(-42), decidedAt: stamp(-40), rejectionReason: "Payment was not received before the start date." },
  { id: "e16", studentId: "s7", courseId: "c6", status: "approved", requestedAt: stamp(-33), decidedAt: stamp(-31) },
  { id: "e17", studentId: "s7", courseId: "c3", status: "completed", requestedAt: stamp(-112), decidedAt: stamp(-108) },
  { id: "e18", studentId: "s8", courseId: "c4", status: "approved", requestedAt: stamp(-24), decidedAt: stamp(-22) },
  { id: "e19", studentId: "s8", courseId: "c5", status: "pending", requestedAt: stamp(-4) },
  { id: "e20", studentId: "s9", courseId: "c2", status: "approved", requestedAt: stamp(-30), decidedAt: stamp(-28) },
  { id: "e21", studentId: "s10", courseId: "c6", status: "rejected", requestedAt: stamp(-36), decidedAt: stamp(-34), rejectionReason: "Account suspended." },
];

// ─── SESSIONS (generated from a simple plan per course) ──────────────────

const sessionPlan = [
  { courseId: "c1", instructorId: "i1", startTime: "18:00", endTime: "20:00", offsets: [-24, -17, -10, -3, 1, 4, 8, 11] },
  { courseId: "c2", instructorId: "i2", startTime: "10:00", endTime: "12:00", offsets: [-19, -12, -5, 2, 6, 9] },
  { courseId: "c3", instructorId: "i2", startTime: "18:00", endTime: "20:30", offsets: [-95, -88, -81, -74] },
  { courseId: "c4", instructorId: "i1", startTime: "18:30", endTime: "20:30", offsets: [-15, -8, -1, 3, 7] },
  { courseId: "c5", instructorId: "i3", startTime: "14:00", endTime: "17:00", offsets: [-12, -5, 2, 9] },
  { courseId: "c6", instructorId: "i4", startTime: "19:00", endTime: "20:30", offsets: [-21, -14, -7, -2, 5, 12] },
];

export const sessions: Session[] = sessionPlan.flatMap((plan) => {
  const course = courses.find((c) => c.id === plan.courseId)!;

  return plan.offsets.map((offset, index) => {
    const courseModule = course.modules[Math.min(Math.floor(index / 2), course.modules.length - 1)];
    const id = `${plan.courseId}-s${index + 1}`;
    // One upcoming session is cancelled to demonstrate the status
    const cancelled = id === "c1-s7";

    return {
      id,
      courseId: plan.courseId,
      instructorId: plan.instructorId,
      moduleId: courseModule.id,
      title: `${courseModule.title} · Live session ${index + 1}`,
      description: `Live class on ${courseModule.description.toLowerCase()} Bring your questions from last week.`,
      date: day(offset),
      startTime: plan.startTime,
      endTime: plan.endTime,
      meetLink: `https://meet.google.com/hex-${plan.courseId}${index + 1}-live`,
      status: cancelled ? "cancelled" : offset < 0 ? "completed" : "scheduled",
    } satisfies Session;
  });
});

// ─── LEARNING RESOURCES ──────────────────────────────────────────────────

function resource(
  id: string,
  courseId: string,
  moduleNumber: number,
  title: string,
  type: ResourceType,
  daysAgo: number,
  description: string,
  extra: Partial<Resource> = {},
): Resource {
  const extension: Record<ResourceType, string> = { pdf: "pdf", pptx: "pptx", zip: "zip", image: "png", doc: "docx", link: "" };
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  return {
    id,
    courseId,
    moduleId: `${courseId}-m${moduleNumber}`,
    title,
    description,
    type,
    fileName: type === "link" ? undefined : `${slug}.${extension[type]}`,
    fileSize: type === "link" ? undefined : 250_000 + ((id.length * 977_531) % 9_000_000),
    url: type === "link" ? "https://developer.mozilla.org" : undefined,
    uploadedAt: stamp(-daysAgo),
    status: "published",
    ...extra,
  };
}

export const resources: Resource[] = [
  resource("r1", "c1", 1, "Course syllabus", "pdf", 30, "Full program, schedule and evaluation rules."),
  resource("r2", "c1", 1, "HTML & CSS slides", "pptx", 24, "Slides from the first two live sessions."),
  resource("r3", "c1", 1, "Layout exercises starter", "zip", 23, "Starter files for the Flexbox and Grid exercises."),
  resource("r4", "c1", 2, "JavaScript cheat sheet", "pdf", 10, "One-page reference for the most used syntax."),
  resource("r5", "c1", 2, "MDN JavaScript guide", "link", 10, "Official reference documentation.", { url: "https://developer.mozilla.org/docs/Web/JavaScript/Guide" }),
  resource("r6", "c1", 2, "DOM events diagram", "image", 3, "Visual summary of event bubbling and capturing."),
  resource("r7", "c1", 3, "React project brief", "doc", 1, "Instructions for the React mini project.", { status: "draft" }),
  resource("r8", "c2", 1, "Interview guide template", "doc", 19, "Questions and structure for user interviews."),
  resource("r9", "c2", 1, "Design thinking slides", "pptx", 19, "Slides from the kick-off session."),
  resource("r10", "c2", 2, "Wireframe kit", "zip", 12, "Figma wireframe components (exported)."),
  resource("r11", "c2", 2, "User flow examples", "image", 5, "Annotated user flows from real products."),
  resource("r12", "c2", 3, "Figma community file", "link", 4, "Design system starter in Figma.", { url: "https://www.figma.com/community" }),
  resource("r13", "c3", 1, "Brand strategy workbook", "pdf", 95, "Exercises to define a brand's positioning."),
  resource("r14", "c3", 2, "Logo grid templates", "zip", 88, "Templates for constructing logos on a grid."),
  resource("r15", "c3", 4, "Brand guideline example", "pdf", 74, "A complete example guideline document."),
  resource("r16", "c4", 1, "React Native setup guide", "pdf", 15, "Install Expo and run your first app."),
  resource("r17", "c4", 2, "Navigation slides", "pptx", 8, "Stacks, tabs and drawers explained."),
  resource("r18", "c4", 2, "Expo documentation", "link", 8, "Official Expo docs.", { url: "https://docs.expo.dev" }),
  resource("r19", "c5", 1, "Editing shortcuts", "pdf", 12, "Keyboard shortcuts for DaVinci Resolve."),
  resource("r20", "c5", 1, "Practice footage", "zip", 12, "Raw clips for the first editing exercise."),
  resource("r21", "c6", 1, "Marketing funnel slides", "pptx", 21, "Awareness to conversion, explained."),
  resource("r22", "c6", 2, "Content calendar template", "doc", 14, "A monthly content planning template."),
  resource("r23", "c6", 4, "Analytics KPI sheet", "pdf", 2, "Which numbers to track and why."),
];

// ─── ASSIGNMENTS & SUBMISSIONS ───────────────────────────────────────────

export const assignments: Assignment[] = [
  { id: "as1", courseId: "c1", moduleId: "c1-m1", title: "Responsive landing page", description: "Build a responsive landing page using semantic HTML, Flexbox and Grid. Submit a ZIP with your files.", dueDate: day(-12), maxGrade: 20, createdAt: stamp(-24) },
  { id: "as2", courseId: "c1", moduleId: "c1-m2", title: "To-do list in JavaScript", description: "Create a to-do list with add, complete and delete actions using vanilla JavaScript.", dueDate: day(3), maxGrade: 20, createdAt: stamp(-8) },
  { id: "as3", courseId: "c1", moduleId: "c1-m3", title: "React weather app", description: "Use React components and state to display weather data from a public API.", dueDate: day(18), maxGrade: 20, createdAt: stamp(-1) },
  { id: "as4", courseId: "c2", moduleId: "c2-m1", title: "Persona & problem statement", description: "Interview two people and create a persona plus a clear problem statement.", dueDate: day(-6), maxGrade: 20, createdAt: stamp(-18) },
  { id: "as5", courseId: "c2", moduleId: "c2-m2", title: "Wireframes for a booking app", description: "Design low-fidelity wireframes for the main flow of a booking app.", dueDate: day(6), maxGrade: 20, createdAt: stamp(-4) },
  { id: "as6", courseId: "c3", moduleId: "c3-m2", title: "Logo concepts", description: "Present three logo concepts with sketches and final vectors.", dueDate: day(-85), maxGrade: 20, createdAt: stamp(-92) },
  { id: "as7", courseId: "c4", moduleId: "c4-m1", title: "Profile screen", description: "Build a profile screen with React Native core components.", dueDate: day(-4), maxGrade: 20, createdAt: stamp(-14) },
  { id: "as8", courseId: "c4", moduleId: "c4-m2", title: "Tab navigation app", description: "Create a three-tab app with shared state.", dueDate: day(9), maxGrade: 20, createdAt: stamp(-2) },
  { id: "as9", courseId: "c5", moduleId: "c5-m1", title: "One-minute reel", description: "Edit the practice footage into a one-minute reel with music.", dueDate: day(5), maxGrade: 20, createdAt: stamp(-10) },
  { id: "as10", courseId: "c6", moduleId: "c6-m1", title: "Funnel analysis", description: "Map the marketing funnel of a brand you like.", dueDate: day(-8), maxGrade: 20, createdAt: stamp(-20) },
  { id: "as11", courseId: "c6", moduleId: "c6-m2", title: "One-month content plan", description: "Create a content calendar for one month.", dueDate: day(7), maxGrade: 20, createdAt: stamp(-6) },
];

export const submissions: Submission[] = [
  { id: "sub1", assignmentId: "as1", studentId: "s1", fileName: "amina-landing-page.zip", submittedAt: stamp(-13, "21:30"), status: "graded", grade: 17, feedback: "Great structure and clean CSS. Work on spacing consistency on mobile." },
  { id: "sub2", assignmentId: "as1", studentId: "s3", fileName: "nour-landing.zip", submittedAt: stamp(-12, "20:10"), status: "graded", grade: 15, feedback: "Good job. Use more semantic tags." },
  { id: "sub3", assignmentId: "as1", studentId: "s4", fileName: "lucas_landing_v2.zip", submittedAt: stamp(-10, "09:00"), status: "late" },
  { id: "sub4", assignmentId: "as4", studentId: "s1", fileName: "persona-amina.pdf", submittedAt: stamp(-7, "18:00"), status: "submitted", comment: "Interviewed two classmates." },
  { id: "sub5", assignmentId: "as4", studentId: "s5", fileName: "meriem-persona.pdf", submittedAt: stamp(-6, "11:00"), status: "graded", grade: 18, feedback: "Very insightful research." },
  { id: "sub6", assignmentId: "as6", studentId: "s1", fileName: "logo-concepts.pdf", submittedAt: stamp(-86), status: "graded", grade: 19, feedback: "Excellent concepts, very professional presentation." },
  { id: "sub7", assignmentId: "as6", studentId: "s7", fileName: "ines-logos.pdf", submittedAt: stamp(-85), status: "graded", grade: 16, feedback: "Nice work on concept two." },
  { id: "sub8", assignmentId: "as7", studentId: "s8", fileName: "profile-screen.zip", submittedAt: stamp(-5), status: "submitted" },
  { id: "sub9", assignmentId: "as10", studentId: "s2", fileName: "funnel.pdf", submittedAt: stamp(-9), status: "graded", grade: 14, feedback: "Good start. Add more data to support your analysis." },
  { id: "sub10", assignmentId: "as10", studentId: "s7", fileName: "funnel-ines.pdf", submittedAt: stamp(-8), status: "submitted" },
];

// ─── ATTENDANCE (generated for completed sessions) ───────────────────────

const attendancePattern: AttendanceStatus[] = ["present", "present", "present", "late", "present", "absent", "present", "excused", "present"];

export const attendance: AttendanceRecord[] = sessions
  .filter((session) => session.status === "completed")
  .flatMap((session, sessionIndex) =>
    enrollments
      .filter((e) => e.courseId === session.courseId && (e.status === "approved" || e.status === "completed"))
      .map((enrollment, studentIndex) => ({
        id: `att-${session.id}-${enrollment.studentId}`,
        sessionId: session.id,
        studentId: enrollment.studentId,
        status: attendancePattern[(sessionIndex + studentIndex * 2) % attendancePattern.length],
      })),
  );

// ─── GROUPS, ANNOUNCEMENTS & NOTIFICATIONS ───────────────────────────────

export const groups: Group[] = [
  { id: "g1", name: "Evening cohort · Autumn", studentIds: ["s1", "s3", "s4", "s8"] },
  { id: "g2", name: "Weekend cohort · Autumn", studentIds: ["s2", "s5", "s6", "s7", "s9"] },
];

export const announcements: Announcement[] = [
  { id: "an1", title: "Welcome to the new Hexel platform", message: "All your sessions, resources and assignments are now in one place. Reach out to support if anything looks wrong.", audience: "all-students", authorId: "a1", authorRole: "admin", createdAt: stamp(-6) },
  { id: "an2", title: "React module starts next week", message: "Please review the JavaScript cheat sheet before our first React session.", audience: "course", courseId: "c1", authorId: "i1", authorRole: "instructor", createdAt: stamp(-2) },
  { id: "an3", title: "Bring your sketchbook on Saturday", message: "The in-person part of Saturday's class will be a wireframing workshop.", audience: "course", courseId: "c2", authorId: "i2", authorRole: "instructor", createdAt: stamp(-4) },
  { id: "an4", title: "Evening cohort: room change", message: "On-site evening meetups move to room B2 starting this week.", audience: "group", groupId: "g1", authorId: "a1", authorRole: "admin", createdAt: stamp(-3) },
  { id: "an5", title: "Instructor meeting on Friday", message: "Monthly instructor sync, Friday 17:00. Agenda: grading policy and new courses.", audience: "instructors", authorId: "a1", authorRole: "admin", createdAt: stamp(-1) },
  { id: "an6", title: "Campaign project groups", message: "Final project groups are published. Check the content calendar resource.", audience: "course", courseId: "c6", authorId: "i4", authorRole: "instructor", createdAt: stamp(-5) },
];

export const notifications: Notification[] = [
  { id: "n1", userId: "s1", title: "Assignment graded", message: "Responsive landing page: 17/20.", link: "/dashboard/student/assignments", read: false, createdAt: stamp(-1) },
  { id: "n2", userId: "s1", title: "Enrollment rejected", message: "Video Editing: this in-person cohort is full.", link: "/dashboard/student/enrollments", read: true, createdAt: stamp(-18) },
  { id: "n3", userId: "s1", title: "New resource", message: "DOM events diagram was added to Web Development.", link: "/dashboard/student/resources", read: false, createdAt: stamp(-3) },
  { id: "n4", userId: "a1", title: "New enrollment request", message: "Yanis Kaci requested Web Development.", link: "/dashboard/management/enrollments", read: false, createdAt: stamp(-1) },
  { id: "n5", userId: "a1", title: "New enrollment request", message: "Amina Bensalem requested Mobile Apps.", link: "/dashboard/management/enrollments", read: false, createdAt: stamp(-2) },
  { id: "n7", userId: "mg1", title: "New enrollment request", message: "Yanis Kaci requested Web Development.", link: "/dashboard/management/enrollments", read: false, createdAt: stamp(-1) },
  { id: "n6", userId: "i1", title: "New submission", message: "Lucas Bernard submitted Responsive landing page (late).", link: "/dashboard/instructor/submissions", read: false, createdAt: stamp(-10) },
];

// ─── PAYMENTS ────────────────────────────────────────────────────────────

export const payments: Payment[] = [
  { id: "p1", studentId: "s1", courseId: "c1", total: 450, amountPaid: 450, date: stamp(-38), method: "Card", status: "paid" },
  { id: "p2", studentId: "s1", courseId: "c2", total: 380, amountPaid: 200, date: stamp(-29), method: "Bank transfer", status: "partial" },
  { id: "p3", studentId: "s1", courseId: "c3", total: 250, amountPaid: 250, date: stamp(-108), method: "Cash", status: "paid" },
  { id: "p4", studentId: "s2", courseId: "c6", total: 320, amountPaid: 320, date: stamp(-33), method: "Card", status: "paid" },
  { id: "p5", studentId: "s3", courseId: "c1", total: 450, amountPaid: 450, date: stamp(-38), method: "Card", status: "paid" },
  { id: "p6", studentId: "s4", courseId: "c1", total: 450, amountPaid: 225, date: stamp(-38), method: "Cash", status: "partial" },
  { id: "p7", studentId: "s4", courseId: "c4", total: 520, amountPaid: 0, date: stamp(-22), method: "Bank transfer", status: "pending" },
  { id: "p8", studentId: "s5", courseId: "c2", total: 380, amountPaid: 380, date: stamp(-29), method: "Card", status: "paid" },
  { id: "p9", studentId: "s5", courseId: "c6", total: 320, amountPaid: 0, date: stamp(-26), method: "Card", status: "refunded" },
  { id: "p10", studentId: "s6", courseId: "c5", total: 280, amountPaid: 280, date: stamp(-17), method: "Cash", status: "paid" },
  { id: "p11", studentId: "s7", courseId: "c6", total: 320, amountPaid: 160, date: stamp(-31), method: "Bank transfer", status: "partial" },
  { id: "p12", studentId: "s7", courseId: "c3", total: 250, amountPaid: 250, date: stamp(-108), method: "Card", status: "paid" },
  { id: "p13", studentId: "s8", courseId: "c4", total: 520, amountPaid: 520, date: stamp(-22), method: "Card", status: "paid" },
  { id: "p14", studentId: "s9", courseId: "c2", total: 380, amountPaid: 380, date: stamp(-28), method: "Cash", status: "paid" },
];

// ─── EVERYTHING TOGETHER ─────────────────────────────────────────────────

export function createInitialData(): PlatformData {
  // structuredClone so local edits never mutate the original mock arrays
  return structuredClone({
    students,
    instructors,
    admins,
    managers,
    courses,
    enrollments,
    sessions,
    resources,
    assignments,
    submissions,
    attendance,
    announcements,
    notifications,
    payments,
    groups,
    settings: {
      schoolName: "Hexel",
      supportEmail: "hello@hexel.com",
      instructorsCanApprove: false,
    },
  });
}
