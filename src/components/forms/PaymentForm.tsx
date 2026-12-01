"use client";

import { useState } from "react";
import type { Payment, PaymentStatus } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useForm from "@/hooks/useForm";
import { findById } from "@/data/selectors";
import { hasErrors, required, type Errors } from "@/lib/validation";
import { todayString } from "@/lib/format";
import Modal, { ModalActions } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Field";

// Status follows from the amounts (unless refunded)
function paymentStatus(total: number, paid: number, refunded: boolean): PaymentStatus {
  if (refunded) return "refunded";
  if (paid >= total) return "paid";
  return paid > 0 ? "partial" : "pending";
}

export default function PaymentForm({ payment, onClose }: { payment?: Payment; onClose: () => void }) {
  const { data, savePayment } = usePlatform();
  const showToast = useToast();
  const { form, onChangeSetForm, hardSet } = useForm({
    studentId: payment?.studentId ?? "",
    courseId: payment?.courseId ?? "",
    total: payment?.total ?? "",
    amountPaid: payment?.amountPaid ?? 0,
    method: payment?.method ?? "Card",
    date: (payment?.date ?? todayString()).slice(0, 10),
  });
  const [refunded, setRefunded] = useState(payment?.status === "refunded");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = required(form, ["studentId", "courseId", "total", "amountPaid", "date"]);
    const total = Number(form.total);
    const paid = Number(form.amountPaid);
    if (total <= 0) nextErrors.total = "Must be greater than 0";
    if (paid < 0 || paid > total) nextErrors.amountPaid = "Must be between 0 and the total";
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    await savePayment(
      { ...form, total, amountPaid: paid, date: new Date(`${form.date}T12:00:00`).toISOString(), status: paymentStatus(total, paid, refunded) },
      payment?.id,
    );
    setLoading(false);
    showToast(payment ? "Payment updated" : "Payment recorded");
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={payment ? "Update payment" : "Record payment"} description="Mock payments only: no payment provider is connected.">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          name="studentId"
          label="Student"
          value={form.studentId}
          onChange={onChangeSetForm}
          placeholder="Select a student"
          options={data.students.map((s) => ({ value: s.id, label: s.fullName }))}
          error={errors.studentId}
          disabled={!!payment}
        />
        <Select
          name="courseId"
          label="Course"
          value={form.courseId}
          onChange={(e) => hardSet({ courseId: e.target.value, total: findById(data.courses, e.target.value)?.price ?? form.total })}
          placeholder="Select a course"
          options={data.courses.map((c) => ({ value: c.id, label: c.title }))}
          error={errors.courseId}
          disabled={!!payment}
        />
        <Input name="total" type="number" min={0} label="Total (USD)" value={form.total} onChange={onChangeSetForm} error={errors.total} />
        <Input name="amountPaid" type="number" min={0} label="Amount paid (USD)" value={form.amountPaid} onChange={onChangeSetForm} error={errors.amountPaid} />
        <Select name="method" label="Method" value={form.method} onChange={onChangeSetForm} options={["Card", "Bank transfer", "Cash"].map((m) => ({ value: m, label: m }))} />
        <Input name="date" type="date" label="Payment date" value={form.date} onChange={onChangeSetForm} error={errors.date} />
        <Checkbox label="Refunded" checked={refunded} onChange={(e) => setRefunded(e.target.checked)} className="sm:col-span-2" />
        <div className="sm:col-span-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Save
            </Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  );
}
