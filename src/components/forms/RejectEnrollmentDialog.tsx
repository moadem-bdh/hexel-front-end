"use client";

import { useState } from "react";
import type { Enrollment } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import { findById } from "@/data/selectors";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";

export default function RejectEnrollmentDialog({ enrollment, onClose }: { enrollment: Enrollment; onClose: () => void }) {
  const { data, changeEnrollmentStatus } = usePlatform();
  const showToast = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReject() {
    if (reason.trim().length < 5) return setError("Please give the student a short reason");
    setLoading(true);
    await changeEnrollmentStatus(enrollment.id, "rejected", reason.trim());
    setLoading(false);
    showToast("Enrollment rejected. The student can see the reason.");
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Reject enrollment"
      description={`${findById(data.students, enrollment.studentId)?.fullName} · ${findById(data.courses, enrollment.courseId)?.title}`}
    >
      <Textarea
        name="reason"
        label="Rejection reason"
        placeholder="e.g. The cohort is full, please apply for the next session."
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          setError("");
        }}
        error={error}
      />
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" loading={loading} onClick={handleReject}>
          Reject
        </Button>
      </ModalActions>
    </Modal>
  );
}
