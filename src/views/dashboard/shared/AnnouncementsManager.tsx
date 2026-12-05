"use client";

import { useState } from "react";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import type { Announcement } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import useStaffCourses from "@/hooks/useStaffCourses";
import { getAudienceLabel, getInstructorAnnouncements, getUser } from "@/data/selectors";
import { isManagement } from "@/data/permissions";
import { hasErrors, required, type Errors } from "@/lib/validation";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal, { ModalActions } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Field";
import Toolbar, { FilterSelect } from "@/components/ui/Toolbar";
import AnnouncementCard from "@/components/dashboard/AnnouncementCard";

function AnnouncementForm({ onClose }: { onClose: () => void }) {
  const { data, publishAnnouncement } = usePlatform();
  const { session } = useAuth();
  const showToast = useToast();
  const courses = useStaffCourses();
  const isAdmin = isManagement(session?.role);
  const { form, onChangeSetForm } = useForm({
    title: "",
    message: "",
    audience: isAdmin ? "all-students" : "course",
    courseId: courses[0]?.id ?? "",
    groupId: data.groups[0]?.id ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  // Instructors can only publish to their own courses
  const audiences = isAdmin
    ? [
        { value: "all-students", label: "All students" },
        { value: "course", label: "A specific course" },
        { value: "group", label: "A specific group" },
        { value: "instructors", label: "Instructors" },
      ]
    : [{ value: "course", label: "One of my courses" }];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["title", "message"]);
    if (form.audience === "course" && !form.courseId) nextErrors.courseId = "Select a course";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    await publishAnnouncement({
      title: form.title,
      message: form.message,
      audience: form.audience,
      courseId: form.audience === "course" ? form.courseId : undefined,
      groupId: form.audience === "group" ? form.groupId : undefined,
      authorId: session!.userId,
      authorRole: session!.role,
    });
    setLoading(false);
    showToast("Announcement published");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="New announcement">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input name="title" label="Title" value={form.title} onChange={onChangeSetForm} error={errors.title} />
        <Textarea name="message" label="Message" value={form.message} onChange={onChangeSetForm} error={errors.message} rows={5} />
        <Select name="audience" label="Audience" value={form.audience} onChange={onChangeSetForm} options={audiences} />
        {form.audience === "course" && (
          <Select name="courseId" label="Course" value={form.courseId} onChange={onChangeSetForm} options={courses.map((c) => ({ value: c.id, label: c.title }))} error={errors.courseId} />
        )}
        {form.audience === "group" && (
          <Select name="groupId" label="Group" value={form.groupId} onChange={onChangeSetForm} options={data.groups.map((g) => ({ value: g.id, label: `${g.name} (${g.studentIds.length} students)` }))} />
        )}
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Publish
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}

export default function AnnouncementsManager() {
  const { data, deleteAnnouncement } = usePlatform();
  const { session } = useAuth();
  const showToast = useToast();
  const [creating, setCreating] = useState(false);
  const [audience, setAudience] = useState("all");
  const [toDelete, setToDelete] = useState<Announcement | null>(null);
  const isAdmin = isManagement(session?.role);

  const announcements = (isAdmin ? [...data.announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : getInstructorAnnouncements(data, session!.userId)).filter(
    (a) => audience === "all" || a.audience === audience,
  );

  return (
    <div>
      <PageHeader
        title="Announcements"
        description={isAdmin ? "Publish news to all students, a course, a group or the instructors." : "Publish news to the students of your courses."}
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
            New announcement
          </Button>
        }
      />

      <Toolbar>
        <FilterSelect
          label="Audience"
          value={audience}
          onChange={setAudience}
          options={[
            { value: "all", label: "Any audience" },
            { value: "all-students", label: "All students" },
            { value: "course", label: "Course" },
            { value: "group", label: "Group" },
            { value: "instructors", label: "Instructors" },
          ]}
        />
      </Toolbar>

      {announcements.length === 0 ? (
        <EmptyState icon={<Megaphone className="size-6" />} title="No announcements" />
      ) : (
        <div className="flex flex-col gap-4">
          {announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              audienceLabel={getAudienceLabel(data, announcement.audience, announcement.courseId, announcement.groupId)}
              authorName={getUser(data, announcement.authorId, announcement.authorRole)?.fullName}
              actions={
                (isAdmin || announcement.authorId === session?.userId) && (
                  <IconButton label="Delete" danger onClick={() => setToDelete(announcement)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                )
              }
            />
          ))}
        </div>
      )}

      {creating && <AnnouncementForm onClose={() => setCreating(false)} />}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this announcement?"
        message="It will disappear for its whole audience."
        onConfirm={async () => {
          // Real null check: the React Compiler reads what this callback uses during render
          if (!toDelete) return;
          await deleteAnnouncement(toDelete.id);
          showToast("Announcement deleted");
        }}
      />
    </div>
  );
}
