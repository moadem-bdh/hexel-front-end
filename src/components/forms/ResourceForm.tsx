"use client";

import { useState } from "react";
import type { Course, Resource } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { findById } from "@/data/selectors";
import { hasErrors, isUrl, required, type Errors } from "@/lib/validation";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { resourceTypes } from "@/components/dashboard/ResourceItem";

type Props = { courses: Course[]; resource?: Resource; onClose: () => void };

// Add / edit a learning resource (mock file or external link)
export default function ResourceForm({ courses, resource, onClose }: Props) {
  const { saveResource } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm, hardSet } = useForm(
    resource ?? {
      courseId: courses[0]?.id ?? "",
      moduleId: courses[0]?.modules[0]?.id ?? "",
      title: "",
      description: "",
      type: "pdf",
      url: "",
      status: "published",
    },
  );
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const course = findById(courses, form.courseId);
  const isLink = form.type === "link";

  async function handleSubmit(status: "published" | "draft") {
    const nextErrors = required(form, ["courseId", "moduleId", "title"]);
    if (isLink && !isUrl(form.url ?? "")) nextErrors.url = "Enter a valid URL (https://...)";
    if (!isLink && !file && !resource?.fileName) nextErrors.file = "Select a file";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    const input = {
      courseId: form.courseId,
      moduleId: form.moduleId,
      title: form.title,
      description: form.description,
      type: form.type,
      status,
      url: isLink ? form.url : undefined,
      fileName: isLink ? undefined : resource?.fileName,
      fileSize: isLink ? undefined : resource?.fileSize,
    };
    await saveResource(input, file ?? undefined, resource?.id);
    setLoading(false);
    showToast(status === "published" ? "Resource published for approved students" : "Resource saved as draft");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={resource ? "Edit resource" : "Add resource"} size="lg">
      <form onSubmit={(e) => e.preventDefault()} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          name="courseId"
          label="Course"
          value={form.courseId}
          onChange={(e) => hardSet({ courseId: e.target.value, moduleId: findById(courses, e.target.value)?.modules[0]?.id ?? "" })}
          options={courses.map((c) => ({ value: c.id, label: c.title }))}
          error={errors.courseId}
        />
        <Select name="moduleId" label="Module" value={form.moduleId} onChange={onChangeSetForm} options={(course?.modules ?? []).map((m) => ({ value: m.id, label: m.title }))} error={errors.moduleId} />
        <Input name="title" label="Title" value={form.title} onChange={onChangeSetForm} error={errors.title} />
        <Select name="type" label="Resource type" value={form.type} onChange={onChangeSetForm} options={resourceTypes} />
        <Textarea name="description" label="Description" value={form.description} onChange={onChangeSetForm} rows={3} wrapperClassName="sm:col-span-2" />

        {isLink ? (
          <Input name="url" label="External URL" placeholder="https://" value={form.url ?? ""} onChange={onChangeSetForm} error={errors.url} wrapperClassName="sm:col-span-2" />
        ) : (
          <Field name="file" label="File" error={errors.file} hint={resource?.fileName ? `Current file: ${resource.fileName}` : "Mock upload: the file stays on your computer."} className="sm:col-span-2">
            <input
              id="file"
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full cursor-pointer rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-greenx file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
            />
          </Field>
        )}

        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="secondary" loading={loading} onClick={() => handleSubmit("draft")}>
              Save as draft
            </Button>
            <Button loading={loading} onClick={() => handleSubmit("published")}>
              Publish
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
