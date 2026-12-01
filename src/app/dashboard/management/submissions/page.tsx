import { Suspense } from "react";
import SubmissionsReview from "@/views/dashboard/shared/SubmissionsReview";

export default function Page() {
  // The view reads URL filters with useSearchParams
  return (
    <Suspense>
      <SubmissionsReview />
    </Suspense>
  );
}
