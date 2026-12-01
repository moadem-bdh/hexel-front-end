"use client";

import { useState } from "react";
import { CalendarClock, FileUp, MessageSquareText, Paperclip } from "lucide-react";
import type { Assignment } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { findById, getAssignmentState, getModuleTitle, getSubmission } from "@/data/selectors";
import { formatDate, formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import Modal, { ModalActions } from "@/components/ui/Modal";
import { Field, Textarea } from "@/components/ui/Field";

// One assignment as seen by a student, with the mock submission dialog
export default function AssignmentCard({ assignment, showCourse }: { assignment: Assignment; showCourse?: boolean }) {
  const { data, submitAssignment } = usePlatform();
  const { user } = useAuth();
  const showToast = useToast();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (!user) return null;

  const submission = getSubmission(data, assignment.id, user.id);
  const state = getAssignmentState(assignment, submission);

  async function handleSubmit() {
    if (!file) return setError("Please select a file to submit");
    setLoading(true);
    await submitAssignment(assignment.id, user!.id, file, comment.trim() || undefined);
    setLoading(false);
    setOpen(false);
    setFile(null);
    setComment("");
    showToast("Assignment submitted");
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-rubik font-bold text-neutral-900">{assignment.title}</h3>
            <StatusBadge status={state} />
          </div>
          <p className="text-sm text-greenx">
            {showCourse && `${findById(data.courses, assignment.courseId)?.title} · `}
            {getModuleTitle(data, assignment.courseId, assignment.moduleId)}
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-neutral-600">
          <CalendarClock className="size-4" />
          Due {formatDate(assignment.dueDate)}
        </p>
      </div>

      <p className="mt-3 text-sm leading-6 text-neutral-700">{assignment.description}</p>

      {submission && (
        <div className="mt-4 rounded-xl bg-neutral-50 p-4 text-sm">
          <p className="flex items-center gap-2 text-neutral-700">
            <Paperclip className="size-4" />
            {submission.fileName} · submitted {formatDateTime(submission.submittedAt)}
          </p>
          {submission.status === "graded" ? (
            <div className="mt-3 border-t border-neutral-200 pt-3">
              <p className="font-semibold">
                Grade: <span className="text-greenx">{submission.grade}/{assignment.maxGrade}</span>
              </p>
              {submission.feedback && (
                <p className="mt-1 flex items-start gap-2 text-neutral-600">
                  <MessageSquareText className="mt-0.5 size-4 shrink-0" />
                  {submission.feedback}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-2 text-muted-foreground">Waiting for the instructor&apos;s review.</p>
          )}
        </div>
      )}

      {!submission && (
        <div className="mt-4">
          <Button size="sm" icon={<FileUp className="size-4" />} onClick={() => setOpen(true)}>
            Submit assignment
          </Button>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={`Submit: ${assignment.title}`} description="Select your file. In this demo the file is not uploaded anywhere.">
        <div className="flex flex-col gap-4">
          <Field name="file" label="File" error={error}>
            <input
              id="file"
              type="file"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setError("");
              }}
              className="block w-full cursor-pointer rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-greenx file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
            />
          </Field>
          <Textarea name="comment" label="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
          {state === "overdue" && <p className="text-xs text-amber-700">The deadline has passed: this submission will be marked as late.</p>}
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit}>
            Submit
          </Button>
        </ModalActions>
      </Modal>
    </div>
  );
}
