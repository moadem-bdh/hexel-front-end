import type { Metadata } from "next";
import CoursesPage from "@/views/courses/CoursesPage";

export const metadata: Metadata = {
  title: "Courses | Hexel",
  description: "Browse Hexel training courses.",
};

export default function Page() {
  return <CoursesPage />;
}
