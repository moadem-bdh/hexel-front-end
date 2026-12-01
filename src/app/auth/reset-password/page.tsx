import { Suspense } from "react";
import type { Metadata } from "next";
import ResetPasswordPage from "@/views/auth/ResetPasswordPage";

export const metadata: Metadata = { title: "Reset password | Hexel" };

export default function Page() {
  return (
    <Suspense>
      <ResetPasswordPage />
    </Suspense>
  );
}
