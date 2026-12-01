"use client";

import { useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth-page/premium-auth";
import AuthLayout from "./AuthLayout";

// Demo accounts from the centralized mock data (frontend demonstration only)
const demoAccounts = [
  { role: "Student", email: "student@hexel.com", password: "student123" },
  { role: "New student", email: "new.student@hexel.com", password: "student123" },
  { role: "Instructor", email: "instructor@hexel.com", password: "instructor123" },
  { role: "Admin", email: "admin@hexel.com", password: "admin123" },
  { role: "Manager", email: "manager@hexel.com", password: "manager123" },
];

export default function AuthPage() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? undefined;
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  return (
    <AuthLayout>
      <div className="bg-white border border-neutral-200/80 shadow-2xl rounded-3xl overflow-hidden">
        {redirectTo?.startsWith("/courses/") && (
          <p className="bg-greenx px-5 py-2.5 text-center text-xs font-medium text-white">
            Sign in or create an account to continue your enrollment request.
          </p>
        )}
        <AuthForm initialMode={initialMode} redirectTo={redirectTo} />
      </div>

      <div className="mt-4 rounded-2xl border border-neutral-200 bg-white/95 p-4 text-xs shadow-sm">
        <p className="font-semibold text-neutral-800">Demo accounts (mock authentication, not secure)</p>
        <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {demoAccounts.map((account) => (
            <li key={account.email} className="text-neutral-600">
              <span className="font-semibold text-greenx">{account.role}:</span> {account.email} / {account.password}
            </li>
          ))}
        </ul>
      </div>
    </AuthLayout>
  );
}
