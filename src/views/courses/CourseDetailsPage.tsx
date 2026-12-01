"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BarChart3, CalendarDays, CheckCircle2, Clock, MonitorPlay, Users } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { findById, getCourseStudents } from "@/data/selectors";
import { formatCurrency, formatDate } from "@/lib/format";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EnrollPanel from "@/components/courses/EnrollPanel";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 font-rubik text-xl font-extrabold text-black">{title}</h2>
      {children}
    </section>
  );
}

export default function CourseDetailsPage({ courseId }: { courseId: string }) {
  const { data } = usePlatform();
  const course = findById(data.courses, courseId);

  if (!course || course.status !== "published") {
    return (
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-32 text-center">
        <h1 className="font-rubik text-3xl font-extrabold">Course not found</h1>
        <p className="mt-2 text-muted-foreground">This course does not exist or is not available anymore.</p>
        <Button href="/courses" className="mt-6">
          Back to courses
        </Button>
      </section>
    );
  }

  const instructor = findById(data.instructors, course.instructorId);
  const seatsTaken = getCourseStudents(data, course.id).length;

  const facts = [
    { icon: <Clock className="size-4" />, label: "Duration", value: course.duration },
    { icon: <CalendarDays className="size-4" />, label: "Schedule", value: course.schedule },
    { icon: <CalendarDays className="size-4" />, label: "Start date", value: formatDate(course.startDate) },
    { icon: <MonitorPlay className="size-4" />, label: "Format", value: course.format },
    { icon: <BarChart3 className="size-4" />, label: "Level", value: course.level },
    { icon: <Users className="size-4" />, label: "Seats", value: `${Math.max(course.capacity - seatsTaken, 0)} of ${course.capacity} available` },
  ];

  return (
    <div className="relative z-10 w-full px-6 pb-10 pt-28 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <Link href="/courses" className="inline-flex items-center gap-1.5 font-rubik text-sm font-semibold text-greenx no-underline hover:underline">
          <ArrowLeft className="size-4" />
          All courses
        </Link>

        {/* Hero */}
        <div className="mt-4 grid grid-cols-1 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm lg:grid-cols-2">
          <div className="flex flex-col justify-center p-6 md:p-10">
            <span className="w-fit rounded-full bg-greenx/10 px-3 py-1 font-rubik text-xs font-bold uppercase tracking-wide text-greenx">{course.category}</span>
            <h1 className="mt-4 font-rubik text-4xl font-extrabold leading-tight text-black md:text-5xl">{course.title}</h1>
            <p className="mt-4 text-base leading-7 text-neutral-600">{course.description}</p>
          </div>
          <div className="relative min-h-64">
            <Image src={course.image} alt={course.title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Section title="What you will learn">
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {course.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2 text-sm text-neutral-700">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-greenx" />
                    {objective}
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Course modules">
              <ol className="flex flex-col gap-3">
                {course.modules.map((module, index) => (
                  <li key={module.id} className="flex gap-4 rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                    <span className="font-gilroy text-2xl font-extrabold text-greenx">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="font-rubik font-bold text-black">{module.title}</p>
                      <p className="text-sm text-neutral-600">{module.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>

            <Section title="Prerequisites">
              <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
                {course.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            {instructor && (
              <Section title="Your instructor">
                <div className="flex items-start gap-4">
                  <Avatar name={instructor.fullName} className="size-14 text-base" />
                  <div>
                    <p className="font-rubik text-lg font-bold">{instructor.fullName}</p>
                    <p className="text-sm font-medium text-greenx">{instructor.specialty}</p>
                    <p className="mt-2 text-sm leading-6 text-neutral-600">{instructor.bio}</p>
                  </div>
                </div>
              </Section>
            )}
          </div>

          {/* Sticky enrollment card */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-muted-foreground">Course price</p>
              <p className="font-rubik text-4xl font-extrabold text-greenx">{formatCurrency(course.price)}</p>

              <ul className="my-6 flex flex-col gap-3 border-y border-neutral-100 py-5">
                {facts.map((fact) => (
                  <li key={fact.label} className="flex items-start justify-between gap-4 text-sm">
                    <span className="flex items-center gap-2 text-neutral-500">
                      {fact.icon}
                      {fact.label}
                    </span>
                    <span className="text-right font-medium text-neutral-900">{fact.value}</span>
                  </li>
                ))}
              </ul>

              {/* useSearchParams inside EnrollPanel needs a Suspense boundary */}
              <Suspense fallback={<Button disabled className="w-full">Enroll Now</Button>}>
                <EnrollPanel course={course} />
              </Suspense>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
