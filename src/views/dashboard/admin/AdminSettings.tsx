"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { hasErrors, isEmail, required, type Errors } from "@/lib/validation";
import PageHeader from "@/components/ui/PageHeader";
import Card, { CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Checkbox, Input } from "@/components/ui/Field";

export default function AdminSettings() {
  const { data, saveSettings, resetDemoData } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm } = useForm({ schoolName: data.settings.schoolName, supportEmail: data.settings.supportEmail });
  const [instructorsCanApprove, setInstructorsCanApprove] = useState(data.settings.instructorsCanApprove);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["schoolName", "supportEmail"]);
    if (form.supportEmail && !isEmail(form.supportEmail)) nextErrors.supportEmail = "Enter a valid email address";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    await saveSettings({ ...form, instructorsCanApprove });
    setLoading(false);
    showToast("Settings saved");
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Platform settings and permissions." />

      <Card>
        <CardHeader title="General" />
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input name="schoolName" label="School name" value={form.schoolName} onChange={onChangeSetForm} error={errors.schoolName} />
          <Input name="supportEmail" type="email" label="Support email" value={form.supportEmail} onChange={onChangeSetForm} error={errors.supportEmail} />
          <div className="sm:col-span-2 rounded-xl border border-neutral-200 p-4">
            <p className="mb-2 font-semibold">Permissions</p>
            <Checkbox
              label="Allow instructors to approve or reject enrollment requests in their own courses"
              checked={instructorsCanApprove}
              onChange={(e) => setInstructorsCanApprove(e.target.checked)}
            />
            <p className="mt-1 pl-6 text-xs text-muted-foreground">Off by default: only administrators review enrollments.</p>
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" loading={loading}>
              Save settings
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader title="Demo data" description="All changes are stored in this browser (localStorage). Reset to restore the original mock data." />
        <Button variant="danger" icon={<RotateCcw className="size-4" />} onClick={() => setConfirmReset(true)}>
          Reset demo data
        </Button>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all demo data?"
        message="Every change made in this browser (enrollments, courses, sessions, new accounts...) will be lost."
        confirmLabel="Reset"
        onConfirm={() => {
          resetDemoData();
          showToast("Demo data restored");
        }}
      />
    </div>
  );
}
