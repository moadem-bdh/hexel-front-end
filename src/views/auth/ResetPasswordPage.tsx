"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import useForm from "@/hooks/useForm";
import { hasErrors, isEmail, type Errors } from "@/lib/validation";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import AuthLayout from "./AuthLayout";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const { resetPassword } = useAuth();
  const { form, onChangeSetForm } = useForm({ email: searchParams.get("email") ?? "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Errors = {};
    if (!isEmail(form.email)) nextErrors.email = "Enter a valid email address";
    if (form.password.length < 8) nextErrors.password = "At least 8 characters";
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = "Passwords don't match";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    try {
      await resetPassword(form.email, form.password);
      setDone(true);
    } catch (error) {
      setErrors({ email: (error as Error).message });
    }
    setLoading(false);
  }

  return (
    <AuthLayout>
      <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xl">
        {done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto size-12 text-greenx" />
            <h1 className="mt-3 text-2xl font-bold">Password updated</h1>
            <p className="mt-1 text-sm text-muted-foreground">You can now sign in with your new password.</p>
            <Button href="/auth" className="mt-5 w-full">
              Sign in
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold">Choose a new password</h1>
              <p className="mt-1 text-sm text-muted-foreground">Demo: the reset token is not verified.</p>
            </div>
            <Input name="email" type="email" label="Email" value={form.email} onChange={onChangeSetForm} error={errors.email} />
            <Input name="password" type="password" label="New password" value={form.password} onChange={onChangeSetForm} error={errors.password} />
            <Input name="confirmPassword" type="password" label="Confirm password" value={form.confirmPassword} onChange={onChangeSetForm} error={errors.confirmPassword} />
            <Button type="submit" loading={loading} className="w-full">
              Update password
            </Button>
          </form>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link href="/auth" className="font-medium text-primary">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
