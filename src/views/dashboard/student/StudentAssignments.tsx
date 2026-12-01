"use client";

import { useState } from "react";
import { NotebookPen } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { getAssignmentState, getStudentAssignments, getSubmission } from "@/data/selectors";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";
import EmptyState from "@/components/ui/EmptyState";
import AssignmentCard from "./AssignmentCard";

export default function StudentAssignments() {
  const { data } = usePlatform();
  const { user } = useAuth();
  const [tab, setTab] = useState("todo");
  if (!user) return null;

  const assignments = getStudentAssignments(data, user.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const stateOf = (id: string) => getAssignmentState(assignments.find((a) => a.id === id)!, getSubmission(data, id, user.id));

  const groups: Record<string, (state: string) => boolean> = {
    todo: (state) => state === "not-submitted" || state === "overdue",
    submitted: (state) => state === "submitted" || state === "late",
    graded: (state) => state === "graded",
  };
  const list = assignments.filter((a) => groups[tab](stateOf(a.id)));

  return (
    <div>
      <PageHeader title="Assignments" description="Submit your work and read your instructors' feedback." />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "todo", label: "To do", count: assignments.filter((a) => groups.todo(stateOf(a.id))).length },
          { value: "submitted", label: "Submitted", count: assignments.filter((a) => groups.submitted(stateOf(a.id))).length },
          { value: "graded", label: "Graded", count: assignments.filter((a) => groups.graded(stateOf(a.id))).length },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState icon={<NotebookPen className="size-6" />} title="Nothing here" message="Assignments of your approved courses appear in these tabs." />
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} showCourse />
          ))}
        </div>
      )}
    </div>
  );
}
