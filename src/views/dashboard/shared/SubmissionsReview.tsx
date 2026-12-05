"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Paperclip } from "lucide-react";
import type { Submission } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useStaffCourses from "@/hooks/useStaffCourses";
import { findById } from "@/data/selectors";
import { formatDateTime } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import Modal, { ModalActions } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Field";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";

function GradeDialog({ submission, onClose }: { submission: Submission; onClose: () => void }) {
  const { data, gradeSubmission } = usePlatform();
  const showToast = useToast();
  const assignment = findById(data.assignments, submission.assignmentId);
  const [grade, setGrade] = useState(submission.grade?.toString() ?? "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    const value = Number(grade);
    if (grade === "" || Number.isNaN(value) || value < 0 || value > (assignment?.maxGrade ?? 20)) {
      return setError(`Enter a grade between 0 and ${assignment?.maxGrade}`);
    }
    setLoading(true);
    await gradeSubmission(submission.id, value, feedback.trim());
    setLoading(false);
    showToast("Grade saved. The student has been notified.");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={`Review: ${assignment?.title}`} description={findById(data.students, submission.studentId)?.fullName}>
      <div className="flex flex-col gap-4">
        <div className="rounded-xl bg-neutral-50 p-3 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <Paperclip className="size-4" />
            {submission.fileName}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Submitted {formatDateTime(submission.submittedAt)}</p>
          {submission.comment && <p className="mt-2 text-neutral-700">&ldquo;{submission.comment}&rdquo;</p>}
        </div>
        <Input name="grade" type="number" label={`Grade (out of ${assignment?.maxGrade})`} value={grade} onChange={(e) => setGrade(e.target.value)} error={error} />
        <Textarea name="feedback" label="Feedback" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </div>
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button loading={loading} onClick={handleSave}>
          Save grade
        </Button>
      </ModalActions>
    </Modal>
  );
}

export default function SubmissionsReview() {
  const { data } = usePlatform();
  const courses = useStaffCourses();
  const searchParams = useSearchParams();
  const [assignmentId, setAssignmentId] = useState(searchParams.get("assignment") ?? "all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [reviewing, setReviewing] = useState<Submission | null>(null);

  const assignments = data.assignments.filter((a) => courses.some((c) => c.id === a.courseId));
  const rows = data.submissions
    .filter((s) => {
      const assignment = findById(assignments, s.assignmentId);
      const student = findById(data.students, s.studentId);
      return (
        assignment &&
        (assignmentId === "all" || s.assignmentId === assignmentId) &&
        (status === "all" || s.status === status) &&
        (student?.fullName ?? "").toLowerCase().includes(search.toLowerCase())
      );
    })
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return (
    <div>
      <PageHeader title="Submissions" description="Review student work, give a grade and leave feedback." />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by student" />
        <FilterSelect label="Assignment" value={assignmentId} onChange={setAssignmentId} options={[{ value: "all", label: "All assignments" }, ...assignments.map((a) => ({ value: a.id, label: a.title }))]} />
        <StatusFilter
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "submitted", label: "To review" },
            { value: "late", label: "Late" },
            { value: "graded", label: "Graded" },
          ]}
        />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No submissions"
        columns={[
          {
            header: "Student",
            cell: (row) => {
              const name = findById(data.students, row.studentId)?.fullName ?? "Unknown";
              return (
                <div className="flex items-center gap-2">
                  <Avatar name={name} className="size-8" />
                  <span className="font-medium text-neutral-900">{name}</span>
                </div>
              );
            },
          },
          {
            header: "Assignment",
            cell: (row) => {
              const assignment = findById(data.assignments, row.assignmentId);
              return (
                <div>
                  <p>{assignment?.title}</p>
                  <p className="text-xs text-muted-foreground">{findById(data.courses, assignment?.courseId)?.title}</p>
                </div>
              );
            },
          },
          { header: "Submitted", cell: (row) => formatDateTime(row.submittedAt) },
          { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Grade", cell: (row) => (row.grade !== undefined ? `${row.grade}/${findById(data.assignments, row.assignmentId)?.maxGrade}` : "—") },
          {
            header: "",
            className: "text-right",
            cell: (row) => (
              <Button size="sm" variant={row.status === "graded" ? "secondary" : "primary"} onClick={() => setReviewing(row)}>
                {row.status === "graded" ? "Edit grade" : "Review"}
              </Button>
            ),
          },
        ]}
      />

      {reviewing && <GradeDialog key={reviewing.id} submission={reviewing} onClose={() => setReviewing(null)} />}
    </div>
  );
}
