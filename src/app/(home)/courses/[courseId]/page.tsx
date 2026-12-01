import CourseDetailsPage from "@/views/courses/CourseDetailsPage";

export default async function Page({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  return <CourseDetailsPage courseId={courseId} />;
}
