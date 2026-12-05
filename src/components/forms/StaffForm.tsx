"use client";

import { useState } from "react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { hasErrors, isEmail, required, type Errors } from "@/lib/validation";
import { demoPasswords, type StaffRole } from "@/services/mockApi";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";

// Admin only: creates an admin, manager or instructor account.
// Students never go through here, they sign up on the auth page.
export default function StaffForm({ onClose }: { onClose: () => void }) {
  const { data, createStaffMember } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm } = useForm({ fullName: "", email: "", phone: "", role: "manager", specialty: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const role = form.role as StaffRole;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, role === "instructor" ? ["fullName", "email", "phone", "specialty"] : ["fullName", "email", "phone"]);
    if (form.email && !isEmail(form.email)) nextErrors.email = "Enter a valid email address";
    const emailTaken = [...data.students, ...data.instructors, ...data.admins, ...data.managers].some((u) => u.email.toLowerCase() === form.email.toLowerCase());
    if (emailTaken) nextErrors.email = "This email is already used";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    await createStaffMember({ ...form, role });
    setLoading(false);
    showToast(`Account created (demo password: ${demoPasswords[role]})`);
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="Add team member" description="Admins assign staff roles. Students create their own account." size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input name="fullName" label="Full name" value={form.fullName} onChange={onChangeSetForm} error={errors.fullName} />
        <Input name="email" type="email" label="Email" value={form.email} onChange={onChangeSetForm} error={errors.email} />
        <Input name="phone" label="Phone" value={form.phone} onChange={onChangeSetForm} error={errors.phone} />
        <Select
          name="role"
          label="Role"
          value={form.role}
          onChange={onChangeSetForm}
          hint={role === "manager" ? "No access to payments, revenue or settings unless you grant it." : undefined}
          options={[
            { value: "manager", label: "Manager" },
            { value: "admin", label: "Administrator" },
            { value: "instructor", label: "Instructor" },
          ]}
        />
        {role === "instructor" && <Input name="specialty" label="Specialty" value={form.specialty} onChange={onChangeSetForm} error={errors.specialty} />}

        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Create account
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
