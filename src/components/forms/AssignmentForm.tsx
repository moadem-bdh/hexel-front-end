"use client";

import { useState } from "react";
import type { Assignment, Course } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { findById } from "@/data/selectors";
import { hasErrors, required, type Errors } from "@/lib/validation";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";

type Props = { courses: Course[]; assignment?: Assignment; onClose: () => void };

export default function AssignmentForm({ courses, assignment, onClose }: Props) {
  const { saveAssignment } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm, hardSet } = useForm(
    assignment ?? {
      courseId: courses[0]?.id ?? "",
      moduleId: courses[0]?.modules[0]?.id ?? "",
      title: "",
      description: "",
      dueDate: "",
      maxGrade: 20,
    },
  );
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const course = findById(courses, form.courseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["courseId", "title", "description", "dueDate", "maxGrade"]);
    if (Number(form.maxGrade) <= 0) nextErrors.maxGrade = "Must be greater than 0";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    await saveAssignment(
      { courseId: form.courseId, moduleId: form.moduleId, title: form.title, description: form.description, dueDate: form.dueDate, maxGrade: Number(form.maxGrade) },
      assignment?.id,
    );
    setLoading(false);
    showToast(assignment ? "Assignment updated" : "Assignment created and visible to enrolled students");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={assignment ? "Edit assignment" : "New assignment"} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          name="courseId"
          label="Course"
          value={form.courseId}
          onChange={(e) => hardSet({ courseId: e.target.value, moduleId: findById(courses, e.target.value)?.modules[0]?.id ?? "" })}
          options={courses.map((c) => ({ value: c.id, label: c.title }))}
          error={errors.courseId}
        />
        <Select name="moduleId" label="Module" value={form.moduleId} onChange={onChangeSetForm} options={(course?.modules ?? []).map((m) => ({ value: m.id, label: m.title }))} />
        <Input name="title" label="Title" value={form.title} onChange={onChangeSetForm} error={errors.title} wrapperClassName="sm:col-span-2" />
        <Textarea name="description" label="Instructions" value={form.description} onChange={onChangeSetForm} error={errors.description} wrapperClassName="sm:col-span-2" />
        <Input name="dueDate" type="date" label="Deadline" value={form.dueDate} onChange={onChangeSetForm} error={errors.dueDate} />
        <Input name="maxGrade" type="number" min={1} label="Maximum grade" value={form.maxGrade} onChange={onChangeSetForm} error={errors.maxGrade} />
        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {assignment ? "Save changes" : "Create assignment"}
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
