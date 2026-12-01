import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { isManagement } from "@/data/permissions";

// Courses the logged-in staff member can manage:
// managers and admins manage every course, instructors only their own.
export default function useStaffCourses() {
  const { data } = usePlatform();
  const { session } = useAuth();

  if (isManagement(session?.role)) return data.courses;
  return data.courses.filter((course) => course.instructorId === session?.userId);
}
