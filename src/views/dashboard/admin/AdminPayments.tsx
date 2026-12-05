"use client";

import { useState } from "react";
import { AlertCircle, Banknote, Pencil, Plus, Wallet } from "lucide-react";
import type { Payment } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { findById, outstandingOf } from "@/data/selectors";
import { formatCurrency, formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import StatCard from "@/components/ui/StatCard";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";
import PaymentForm from "@/components/forms/PaymentForm";

export default function AdminPayments() {
  const { data } = usePlatform();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [method, setMethod] = useState("all");
  const [editing, setEditing] = useState<Payment | "new" | null>(null);

  const rows = data.payments
    .filter((p) => {
      const student = findById(data.students, p.studentId);
      const course = findById(data.courses, p.courseId);
      return (
        (status === "all" || p.status === status) &&
        (method === "all" || p.method === method) &&
        `${student?.fullName} ${course?.title}`.toLowerCase().includes(search.toLowerCase())
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const collected = data.payments.filter((p) => p.status !== "refunded").reduce((sum, p) => sum + p.amountPaid, 0);
  const outstanding = data.payments.reduce((sum, p) => sum + outstandingOf(p), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments"
        description="Mock payment tracking. No real payment provider is connected."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")}>
            Record payment
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Collected" value={formatCurrency(collected)} icon={<Wallet className="size-5" />} />
        <StatCard label="Outstanding balance" value={formatCurrency(outstanding)} icon={<AlertCircle className="size-5" />} />
        <StatCard label="Unpaid / partial" value={data.payments.filter((p) => p.status === "pending" || p.status === "partial").length} icon={<Banknote className="size-5" />} />
      </div>

      <div>
        <Toolbar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search student or course" />
          <StatusFilter
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All" },
              { value: "paid", label: "Paid" },
              { value: "partial", label: "Partial" },
              { value: "pending", label: "Pending" },
              { value: "refunded", label: "Refunded" },
            ]}
          />
          <FilterSelect label="Method" value={method} onChange={setMethod} options={[{ value: "all", label: "Any method" }, ...["Card", "Bank transfer", "Cash"].map((m) => ({ value: m, label: m }))]} />
        </Toolbar>

        <DataTable
          rows={rows}
          rowKey={(row) => row.id}
          emptyTitle="No payments found"
          columns={[
            { header: "Student", cell: (row) => <span className="font-medium text-neutral-900">{findById(data.students, row.studentId)?.fullName}</span> },
            { header: "Course", cell: (row) => findById(data.courses, row.courseId)?.title },
            { header: "Amount", cell: (row) => `${formatCurrency(row.amountPaid)} / ${formatCurrency(row.total)}` },
            {
              header: "Outstanding",
              cell: (row) => <span className={outstandingOf(row) > 0 ? "font-semibold text-red-600" : ""}>{formatCurrency(outstandingOf(row))}</span>,
            },
            { header: "Date", cell: (row) => formatDate(row.date) },
            { header: "Method", cell: (row) => row.method },
            { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
            {
              header: "",
              className: "text-right",
              cell: (row) => (
                <IconButton label="Update payment" onClick={() => setEditing(row)}>
                  <Pencil className="size-4" />
                </IconButton>
              ),
            },
          ]}
        />
      </div>

      {editing && <PaymentForm key={editing === "new" ? "new" : editing.id} payment={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
