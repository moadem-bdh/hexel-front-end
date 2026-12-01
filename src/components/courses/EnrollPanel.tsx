"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Info, XCircle } from "lucide-react";
import type { Course } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { getEnrollment } from "@/data/selectors";
import Button from "@/components/ui/Button";
import Modal, { ModalActions } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Field";

// The "Enroll Now" logic of the course details page
export default function EnrollPanel({ course }: { course: Course }) {
  const { data, requestEnrollment } = usePlatform();
  const { user, role, ready } = useAuth();
  const showToast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const enrollment = user && role === "student" ? getEnrollment(data, user.id, course.id) : undefined;
  const canRequest = course.enrollmentOpen && (!enrollment || enrollment.status === "rejected" || enrollment.status === "cancelled");

  // Coming back from login / registration with ?enroll=1 opens the request dialog
  const autoOpen = ready && !dismissed && searchParams.get("enroll") === "1" && role === "student" && canRequest;
  const dialogOpen = open || autoOpen;

  function closeDialog() {
    setOpen(false);
    setDismissed(true);
  }

  function handleEnrollClick() {
    if (!user) {
      // Keep the course in the URL so we come back here after authentication
      router.push(`/auth?redirect=${encodeURIComponent(`${pathname}?enroll=1`)}`);
      return;
    }
    setOpen(true);
  }

  async function handleSubmit() {
    if (!user) return;
    setLoading(true);
    try {
      await requestEnrollment(user.id, course.id, note.trim() || undefined);
      showToast("Enrollment request sent. You'll be notified once it's reviewed.");
      closeDialog();
      setNote("");
      router.replace(pathname);
    } catch (error) {
      showToast((error as Error).message, "error");
    }
    setLoading(false);
  }

  // Staff accounts can't enroll
  if (user && role !== "student") {
    return (
      <p className="flex items-start gap-2 rounded-xl bg-neutral-100 p-3 text-sm text-neutral-600">
        <Info className="mt-0.5 size-4 shrink-0" />
        You are signed in as {role}. Only student accounts can request enrollment.
      </p>
    );
  }

  if (enrollment?.status === "pending") {
    return (
      <div className="flex flex-col gap-3">
        <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          <Clock className="mt-0.5 size-4 shrink-0" />
          Your enrollment request is pending review. You will get access once an administrator approves it.
        </p>
        <Button variant="secondary" href="/dashboard/student/enrollments">
          View my enrollments
        </Button>
      </div>
    );
  }

  if (enrollment?.status === "approved" || enrollment?.status === "completed") {
    return (
      <div className="flex flex-col gap-3">
        <p className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {enrollment.status === "approved" ? "You are enrolled in this course." : "You have completed this course."}
        </p>
        <Button href={enrollment.status === "approved" ? `/dashboard/student/courses/${course.id}` : "/dashboard/student/certificates"}>
          {enrollment.status === "approved" ? "Go to course" : "View certificate"}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {enrollment?.status === "rejected" && (
        <p className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <XCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            Your previous request was rejected{enrollment.rejectionReason ? `: ${enrollment.rejectionReason}` : "."} You can send a new request.
          </span>
        </p>
      )}

      <Button onClick={handleEnrollClick} disabled={!course.enrollmentOpen} className="w-full">
        {course.enrollmentOpen ? (enrollment ? "Request again" : "Enroll Now") : "Enrollment closed"}
      </Button>
      {!user && <p className="text-center text-xs text-muted-foreground">You will be asked to sign in or create an account first.</p>}

      <Modal open={dialogOpen} onClose={closeDialog} title={`Enroll in ${course.title}`} description="Your request will be reviewed by our team. Creating a request does not give access until it is approved.">
        <Textarea
          name="note"
          label="Message (optional)"
          placeholder="Tell us about your background or goals"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <ModalActions>
          <Button variant="secondary" onClick={closeDialog}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit}>
            Submit request
          </Button>
        </ModalActions>
      </Modal>
    </div>
  );
}
