"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Course, CourseModule } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { hasErrors, required, type Errors } from "@/lib/validation";
import { createId } from "@/lib/format";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";

// Images available in /public for the demo
const images = ["/assets/images/about-test-1.png", "/assets/images/about-test-2.png", "/assets/images/about-test-3.png", "/assets/images/hero-image.png"];

const toLines = (list: string[]) => list.join("\n");
const fromLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export default function CourseForm({ course, onClose }: { course?: Course; onClose: () => void }) {
  const { data, saveCourse } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm } = useForm({
    title: course?.title ?? "",
    category: course?.category ?? "",
    level: course?.level ?? "Beginner",
    instructorId: course?.instructorId ?? "",
    duration: course?.duration ?? "",
    price: course?.price ?? "",
    capacity: course?.capacity ?? 20,
    format: course?.format ?? "Online live",
    schedule: course?.schedule ?? "",
    startDate: course?.startDate ?? "",
    image: course?.image ?? images[0],
    shortDescription: course?.shortDescription ?? "",
    description: course?.description ?? "",
    objectives: toLines(course?.objectives ?? []),
    prerequisites: toLines(course?.prerequisites ?? []),
    status: course?.status ?? "draft",
  });
  const [enrollmentOpen, setEnrollmentOpen] = useState(course?.enrollmentOpen ?? true);
  const [modules, setModules] = useState<CourseModule[]>(course?.modules ?? [{ id: createId("m"), title: "", description: "" }]);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  // ─── modules editor ───
  function updateModule(index: number, patch: Partial<CourseModule>) {
    setModules((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }
  function moveModule(index: number, direction: -1 | 1) {
    setModules((prev) => {
      const next = [...prev];
      [next[index], next[index + direction]] = [next[index + direction], next[index]];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["title", "category", "instructorId", "duration", "price", "schedule", "startDate", "shortDescription", "description"]);
    if (Number(form.price) < 0) nextErrors.price = "Price can't be negative";
    if (Number(form.capacity) < 1) nextErrors.capacity = "At least 1 seat";
    if (fromLines(form.objectives).length === 0) nextErrors.objectives = "Add at least one objective";
    if (modules.length === 0 || modules.some((m) => !m.title.trim())) nextErrors.modules = "Every module needs a title";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    await saveCourse(
      {
        ...form,
        price: Number(form.price),
        capacity: Number(form.capacity),
        objectives: fromLines(form.objectives),
        prerequisites: fromLines(form.prerequisites),
        modules: modules.map((m) => ({ ...m, title: m.title.trim() })),
        enrollmentOpen,
      },
      course?.id,
    );
    setLoading(false);
    showToast(course ? "Course updated" : "Course created");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={course ? "Edit course" : "New course"} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input name="title" label="Title" value={form.title} onChange={onChangeSetForm} error={errors.title} />
        <Input name="category" label="Category" placeholder="Development, Design..." value={form.category} onChange={onChangeSetForm} error={errors.category} />
        <Select
          name="instructorId"
          label="Instructor"
          value={form.instructorId}
          onChange={onChangeSetForm}
          placeholder="Assign an instructor"
          options={data.instructors.filter((i) => i.status === "active").map((i) => ({ value: i.id, label: i.fullName }))}
          error={errors.instructorId}
        />
        <Select name="level" label="Level" value={form.level} onChange={onChangeSetForm} options={["Beginner", "Intermediate", "Advanced", "All levels"].map((v) => ({ value: v, label: v }))} />
        <Input name="price" type="number" min={0} label="Price (USD)" value={form.price} onChange={onChangeSetForm} error={errors.price} />
        <Input name="duration" label="Duration" placeholder="8 weeks" value={form.duration} onChange={onChangeSetForm} error={errors.duration} />
        <Input name="capacity" type="number" min={1} label="Capacity (seats)" value={form.capacity} onChange={onChangeSetForm} error={errors.capacity} />
        <Select name="format" label="Learning format" value={form.format} onChange={onChangeSetForm} options={["Online live", "In person", "Hybrid"].map((v) => ({ value: v, label: v }))} />
        <Input name="schedule" label="Schedule" placeholder="Mon & Thu, 18:00 – 20:00" value={form.schedule} onChange={onChangeSetForm} error={errors.schedule} />
        <Input name="startDate" type="date" label="Start date" value={form.startDate} onChange={onChangeSetForm} error={errors.startDate} />
        <Select name="image" label="Cover image" value={form.image} onChange={onChangeSetForm} options={images.map((src) => ({ value: src, label: src.split("/").pop()! }))} />
        <Select
          name="status"
          label="Status"
          value={form.status}
          onChange={onChangeSetForm}
          options={[
            { value: "draft", label: "Draft (hidden)" },
            { value: "published", label: "Published" },
            { value: "archived", label: "Archived" },
          ]}
        />
        <Input name="shortDescription" label="Short description" value={form.shortDescription} onChange={onChangeSetForm} error={errors.shortDescription} wrapperClassName="sm:col-span-2" />
        <Textarea name="description" label="Full description" value={form.description} onChange={onChangeSetForm} error={errors.description} wrapperClassName="sm:col-span-2" />
        <Textarea name="objectives" label="Learning objectives" hint="One per line" value={form.objectives} onChange={onChangeSetForm} error={errors.objectives} />
        <Textarea name="prerequisites" label="Prerequisites" hint="One per line" value={form.prerequisites} onChange={onChangeSetForm} />

        {/* Modules */}
        <div className="sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-neutral-800">Modules</p>
            <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => setModules((prev) => [...prev, { id: createId("m"), title: "", description: "" }])}>
              Add module
            </Button>
          </div>
          {errors.modules && <p className="mb-2 text-xs text-destructive">{errors.modules}</p>}
          <ol className="flex flex-col gap-2">
            {modules.map((module, index) => (
              <li key={module.id} className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-start">
                <span className="font-gilroy text-lg font-extrabold text-greenx sm:pt-2">{index + 1}</span>
                <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input name={`module-title-${index}`} placeholder="Module title" value={module.title} onChange={(e) => updateModule(index, { title: e.target.value })} />
                  <Input name={`module-desc-${index}`} placeholder="Short description" value={module.description} onChange={(e) => updateModule(index, { description: e.target.value })} />
                </div>
                <div className="flex gap-1">
                  <IconButton label="Move up" disabled={index === 0} onClick={() => moveModule(index, -1)}>
                    <ArrowUp className="size-4" />
                  </IconButton>
                  <IconButton label="Move down" disabled={index === modules.length - 1} onClick={() => moveModule(index, 1)}>
                    <ArrowDown className="size-4" />
                  </IconButton>
                  <IconButton label="Remove module" danger onClick={() => setModules((prev) => prev.filter((_, i) => i !== index))}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <Checkbox label="Enrollment open (students can send requests)" checked={enrollmentOpen} onChange={(e) => setEnrollmentOpen(e.target.checked)} className="sm:col-span-2" />

        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {course ? "Save changes" : "Create course"}
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
