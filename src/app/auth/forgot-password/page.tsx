import type { Metadata } from "next";
import ForgotPasswordPage from "@/views/auth/ForgotPasswordPage";

export const metadata: Metadata = { title: "Forgot password | Hexel" };

export default function Page() {
  return <ForgotPasswordPage />;
}
