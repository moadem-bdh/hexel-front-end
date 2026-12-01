"use client";

import { useState } from "react";
import type { Instructor } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { findById } from "@/data/selectors";
import { hasErrors, isEmail, required, type Errors } from "@/lib/validation";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";

export default function InstructorForm({ instructor, onClose }: { instructor?: Instructor; onClose: () => void }) {
  const { data, saveInstructor, assignCourseInstructor } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm } = useForm({
    fullName: instructor?.fullName ?? "",
    email: instructor?.email ?? "",
    phone: instructor?.phone ?? "",
    specialty: instructor?.specialty ?? "",
    bio: instructor?.bio ?? "",
    status: instructor?.status ?? "active",
  });
  const assigned = data.courses.filter((c) => c.instructorId === instructor?.id).map((c) => c.id);
  const [courseIds, setCourseIds] = useState<string[]>(assigned);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  function toggleCourse(id: string) {
    setCourseIds((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["fullName", "email", "phone", "specialty"]);
    if (form.email && !isEmail(form.email)) nextErrors.email = "Enter a valid email address";
    const emailTaken = [...data.students, ...data.instructors, ...data.admins, ...data.managers].some((u) => u.email === form.email && u.id !== instructor?.id);
    if (emailTaken) nextErrors.email = "This email is already used";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    const saved = await saveInstructor(form, instructor?.id);
    // Assign the newly checked courses to this instructor
    for (const courseId of courseIds.filter((id) => !assigned.includes(id))) {
      await assignCourseInstructor(courseId, saved.id);
    }
    setLoading(false);
    showToast(instructor ? "Instructor updated" : "Instructor added (demo password: instructor123)");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={instructor ? "Edit instructor" : "Add instructor"} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input name="fullName" label="Full name" value={form.fullName} onChange={onChangeSetForm} error={errors.fullName} />
        <Input name="email" type="email" label="Email" value={form.email} onChange={onChangeSetForm} error={errors.email} />
        <Input name="phone" label="Phone" value={form.phone} onChange={onChangeSetForm} error={errors.phone} />
        <Input name="specialty" label="Specialty" value={form.specialty} onChange={onChangeSetForm} error={errors.specialty} />
        <Textarea name="bio" label="Bio" value={form.bio} onChange={onChangeSetForm} rows={3} wrapperClassName="sm:col-span-2" />
        <Select
          name="status"
          label="Account status"
          value={form.status}
          onChange={onChangeSetForm}
          options={[
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />

        <div className="sm:col-span-2">
          <p className="mb-2 text-sm font-medium text-neutral-800">Assigned courses</p>
          <div className="grid grid-cols-1 gap-2 rounded-xl border border-neutral-200 p-3 sm:grid-cols-2">
            {data.courses.map((course) => {
              const isAssigned = assigned.includes(course.id);
              const other = findById(data.instructors, course.instructorId);
              return (
                <Checkbox
                  key={course.id}
                  label={`${course.title}${!isAssigned && other ? ` (now: ${other.fullName})` : ""}`}
                  checked={courseIds.includes(course.id)}
                  // A course always needs an instructor: reassign it instead of unchecking
                  disabled={isAssigned}
                  onChange={() => toggleCourse(course.id)}
                />
              );
            })}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Checking a course reassigns it to this instructor. To remove a course, assign it to someone else.</p>
        </div>

        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {instructor ? "Save changes" : "Add instructor"}
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
