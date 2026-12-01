import StudentCourseDetail from "@/views/dashboard/student/StudentCourseDetail";

export default async function Page({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  return <StudentCourseDetail courseId={courseId} />;
}
