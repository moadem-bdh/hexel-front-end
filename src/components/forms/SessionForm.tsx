"use client";

import { useState } from "react";
import type { Course, Session } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { findById } from "@/data/selectors";
import { isManagement } from "@/data/permissions";
import { hasErrors, isUrl, required, type Errors } from "@/lib/validation";
import { todayString } from "@/lib/format";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";

type Props = { courses: Course[]; session?: Session; onClose: () => void };

// Create / edit / reschedule a live session
export default function SessionForm({ courses, session, onClose }: Props) {
  const { data, saveSession } = usePlatform();
  const { role } = useAuth();
  const showToast = useToast();
  const { form, onChangeSetForm, hardSet } = useForm(
    session ?? {
      courseId: courses[0]?.id ?? "",
      instructorId: courses[0]?.instructorId ?? "",
      moduleId: courses[0]?.modules[0]?.id ?? "",
      title: "",
      description: "",
      date: todayString(),
      startTime: "18:00",
      endTime: "20:00",
      meetLink: "https://meet.google.com/",
      status: "scheduled",
    },
  );
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const course = findById(courses, form.courseId);

  function handleCourseChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = findById(courses, e.target.value);
    hardSet({ courseId: e.target.value, instructorId: next?.instructorId ?? "", moduleId: next?.modules[0]?.id ?? "" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["courseId", "title", "date", "startTime", "endTime", "meetLink", "instructorId"]);
    if (form.endTime <= form.startTime) nextErrors.endTime = "End time must be after start time";
    if (form.meetLink && (!isUrl(form.meetLink) || !form.meetLink.includes("meet.google.com/") || form.meetLink.endsWith("meet.google.com/")))
      nextErrors.meetLink = "Enter a full Google Meet link (https://meet.google.com/...)";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    const { id, ...input } = form;
    void id;
    await saveSession(input, session?.id);
    setLoading(false);
    showToast(session ? "Session updated" : "Session created. Enrolled students can now see it.");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={session ? "Edit session" : "New session"} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select name="courseId" label="Course" value={form.courseId} onChange={handleCourseChange} options={courses.map((c) => ({ value: c.id, label: c.title }))} error={errors.courseId} />
        <Select
          name="moduleId"
          label="Module"
          value={form.moduleId}
          onChange={onChangeSetForm}
          options={(course?.modules ?? []).map((m) => ({ value: m.id, label: m.title }))}
        />
        {/* Only management can assign another instructor */}
        {isManagement(role) && (
          <Select
            name="instructorId"
            label="Instructor"
            value={form.instructorId}
            onChange={onChangeSetForm}
            placeholder="Select an instructor"
            options={data.instructors.filter((i) => i.status === "active").map((i) => ({ value: i.id, label: i.fullName }))}
            error={errors.instructorId}
          />
        )}
        <Input name="title" label="Title" value={form.title} onChange={onChangeSetForm} error={errors.title} wrapperClassName={isManagement(role) ? "" : "sm:col-span-2"} />
        <Textarea name="description" label="Description" value={form.description} onChange={onChangeSetForm} rows={3} wrapperClassName="sm:col-span-2" />
        <Input name="date" type="date" label="Date" value={form.date} onChange={onChangeSetForm} error={errors.date} />
        <div className="grid grid-cols-2 gap-3">
          <Input name="startTime" type="time" label="Start" value={form.startTime} onChange={onChangeSetForm} error={errors.startTime} />
          <Input name="endTime" type="time" label="End" value={form.endTime} onChange={onChangeSetForm} error={errors.endTime} />
        </div>
        <Input name="meetLink" label="Google Meet link" value={form.meetLink} onChange={onChangeSetForm} error={errors.meetLink} wrapperClassName="sm:col-span-2" />
        {session && (
          <Select
            name="status"
            label="Status"
            value={form.status}
            onChange={onChangeSetForm}
            options={[
              { value: "scheduled", label: "Scheduled" },
              { value: "completed", label: "Completed" },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />
        )}
        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {session ? "Save changes" : "Create session"}
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
