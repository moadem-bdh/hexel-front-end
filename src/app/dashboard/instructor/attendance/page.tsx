import { Suspense } from "react";
import AttendanceManager from "@/views/dashboard/shared/AttendanceManager";

export default function Page() {
  // The view reads URL filters with useSearchParams
  return (
    <Suspense>
      <AttendanceManager />
    </Suspense>
  );
}
