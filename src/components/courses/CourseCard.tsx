import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Clock, UserRound } from "lucide-react";
import type { Course } from "@/data/types";
import { formatCurrency } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";

export default function CourseCard({ course, instructorName, href }: { course: Course; instructorName?: string; href: string }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={course.image}
          alt={course.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 font-rubik text-xs font-bold uppercase tracking-wide text-greenx">
          {course.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-rubik text-xl font-extrabold leading-tight text-black">{course.title}</h3>
          <StatusBadge status={course.enrollmentOpen ? "open" : "closed"} label={course.enrollmentOpen ? "Enrolling" : "Closed"} />
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-600">{course.shortDescription}</p>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-neutral-600">
          <li className="flex items-center gap-1.5">
            <UserRound className="size-3.5 text-greenx" />
            {instructorName ?? "TBA"}
          </li>
          <li className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-greenx" />
            {course.duration}
          </li>
          <li className="flex items-center gap-1.5">
            <BarChart3 className="size-3.5 text-greenx" />
            {course.level}
          </li>
        </ul>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="font-rubik text-2xl font-extrabold text-greenx">{formatCurrency(course.price)}</span>
          <Link
            href={href}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-greenx px-5 font-rubik text-sm font-semibold text-white no-underline transition-colors hover:bg-black"
          >
            View details
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
