"use client";

import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { requestPasswordReset } from "@/services/mockApi";
import { isEmail } from "@/lib/validation";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import AuthLayout from "./AuthLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email address");
    setError("");
    setLoading(true);
    await requestPasswordReset(email);
    setLoading(false);
    setSent(true);
  }

  return (
    <AuthLayout>
      <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xl">
        {sent ? (
          <div className="text-center">
            <MailCheck className="mx-auto size-12 text-greenx" />
            <h1 className="mt-3 text-2xl font-bold">Check your inbox</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              If an account exists for {email}, a reset link has been sent. In this demo no email is sent: use the button below.
            </p>
            <Button href={`/auth/reset-password?email=${encodeURIComponent(email)}`} className="mt-5 w-full">
              Open reset link (demo)
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Forgot your password?</h1>
              <p className="mt-1 text-sm text-muted-foreground">Enter your email and we will send you a reset link.</p>
            </div>
            <Input name="email" type="email" label="Email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
            <Button type="submit" loading={loading} className="w-full">
              Send reset link
            </Button>
          </form>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Remembered it?{" "}
          <Link href="/auth" className="font-medium text-primary">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
