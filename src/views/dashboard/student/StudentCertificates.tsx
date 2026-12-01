"use client";

import { useState } from "react";
import Image from "next/image";
import { Award, Printer } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getStudentEnrollments } from "@/data/selectors";
import type { Enrollment } from "@/data/types";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

export default function StudentCertificates() {
  const { data } = usePlatform();
  const { user } = useAuth();
  const [preview, setPreview] = useState<Enrollment | null>(null);
  if (!user) return null;

  // A certificate exists for every completed enrollment
  const completed = getStudentEnrollments(data, user.id).filter((e) => e.status === "completed");
  const previewCourse = findById(data.courses, preview?.courseId);

  return (
    <div>
      <PageHeader title="Certificates" description="Certificates of the courses you completed." />

      {completed.length === 0 ? (
        <EmptyState icon={<Award className="size-6" />} title="No certificates yet" message="Complete a course to receive your certificate." />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {completed.map((enrollment) => {
            const course = findById(data.courses, enrollment.courseId);
            return (
              <div key={enrollment.id} className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-full bg-greenx text-white">
                    <Award className="size-6" />
                  </div>
                  <div>
                    <p className="font-rubik font-bold">{course?.title}</p>
                    <p className="text-sm text-muted-foreground">Certificate ID: HX-{enrollment.id.toUpperCase()}</p>
                  </div>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setPreview(enrollment)}>
                  View certificate
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!preview} onClose={() => setPreview(null)} title="Certificate of completion" size="lg">
        <div className="rounded-2xl border-4 border-double border-greenx p-8 text-center">
          <Image src="/assets/icons/logo-color.svg" alt="Hexel" width={80} height={80} className="mx-auto h-16 w-auto" />
          <p className="mt-4 font-gilroy text-sm font-extrabold uppercase tracking-[0.3em] text-greenx">Certificate of completion</p>
          <p className="mt-6 text-sm text-muted-foreground">This certifies that</p>
          <p className="mt-1 font-rubik text-3xl font-extrabold">{user.fullName}</p>
          <p className="mt-4 text-sm text-muted-foreground">has successfully completed the course</p>
          <p className="mt-1 font-rubik text-xl font-bold text-greenx">{previewCourse?.title}</p>
          <p className="mt-6 text-xs text-muted-foreground">
            {previewCourse?.duration} · issued {formatDate(preview?.decidedAt ?? preview?.requestedAt ?? "")} · HX-{preview?.id.toUpperCase()}
          </p>
        </div>
        <div className="mt-4 flex justify-end">
          <Button icon={<Printer className="size-4" />} onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </Modal>
    </div>
  );
}
