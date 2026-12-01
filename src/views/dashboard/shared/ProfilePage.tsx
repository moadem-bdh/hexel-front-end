"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { hasErrors, isEmail, required, type Errors } from "@/lib/validation";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { Input, Textarea } from "@/components/ui/Field";
import { roleLabels } from "@/components/dashboard/navigation";

// Profile page shared by students, instructors and admins
export default function ProfilePage() {
  const { user, role, updateProfile } = useAuth();
  const showToast = useToast();
  const { form, onChangeSetForm } = useForm({
    fullName: user?.fullName ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    bio: user?.bio ?? "",
    city: (user && "city" in user ? user.city : "") ?? "",
    specialty: (user && "specialty" in user ? user.specialty : "") ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  if (!user || !role) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["fullName", "email", "phone"]);
    if (form.email && !isEmail(form.email)) nextErrors.email = "Enter a valid email address";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    const patch: Record<string, string> = { fullName: form.fullName, email: form.email, phone: form.phone, bio: form.bio };
    if (role === "student") patch.city = form.city;
    if (role === "instructor") patch.specialty = form.specialty;
    await updateProfile(patch);
    setLoading(false);
    showToast("Profile updated");
  }

  return (
    <div>
      <PageHeader title="My Profile" description="Update your personal information." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center text-center lg:self-start">
          <Avatar name={user.fullName} className="size-20 text-xl" />
          <p className="mt-3 font-rubik text-lg font-bold">{user.fullName}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-3 flex gap-2">
            <StatusBadge status="completed" label={roleLabels[role]} />
            <StatusBadge status={user.status} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Member since {formatDate(user.joinedAt)}</p>
        </Card>

        <Card className="lg:col-span-2">
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input name="fullName" label="Full name" value={form.fullName} onChange={onChangeSetForm} error={errors.fullName} />
            <Input name="email" type="email" label="Email" value={form.email} onChange={onChangeSetForm} error={errors.email} />
            <Input name="phone" label="Phone" value={form.phone} onChange={onChangeSetForm} error={errors.phone} />
            {role === "student" && <Input name="city" label="City" value={form.city} onChange={onChangeSetForm} />}
            {role === "instructor" && <Input name="specialty" label="Specialty" value={form.specialty} onChange={onChangeSetForm} />}
            <Textarea name="bio" label="Bio" value={form.bio} onChange={onChangeSetForm} wrapperClassName="sm:col-span-2" />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" loading={loading}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
