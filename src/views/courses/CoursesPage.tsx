"use client";

import { useState } from "react";
import { usePlatform } from "@/contexts/PlatformContext";
import { findById, getPublicCourses } from "@/data/selectors";
import { cn } from "@/lib/utils";
import CourseCard from "@/components/courses/CourseCard";
import EmptyState from "@/components/ui/EmptyState";
import { FilterSelect, SearchInput } from "@/components/ui/Toolbar";

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title", label: "Title: A to Z" },
];

export default function CoursesPage() {
  const { data } = usePlatform();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");

  const courses = getPublicCourses(data);
  const categories = ["All", ...new Set(courses.map((c) => c.category))];
  const query = search.toLowerCase();

  const visible = courses
    .filter((course) => category === "All" || course.category === category)
    .filter((course) => {
      const instructor = findById(data.instructors, course.instructorId)?.fullName ?? "";
      return `${course.title} ${course.shortDescription} ${instructor}`.toLowerCase().includes(query);
    })
    .sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "title") return a.title.localeCompare(b.title);
      return b.createdAt.localeCompare(a.createdAt);
    });

  return (
    <section className="relative z-10 w-full px-6 pb-10 pt-32 md:px-12 lg:px-20">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <h1 className="font-gilroy text-5xl font-extrabold uppercase tracking-[0.2em] text-greenx md:text-6xl">Courses</h1>
        <p className="mt-4 font-rubik text-base leading-7 text-black md:text-lg">
          Live, hands-on programs taught by practitioners. Pick a course, send your enrollment request and our team will get back to you.
        </p>
      </div>

      {/* Filters */}
      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 font-rubik text-sm font-semibold transition-colors",
                category === item ? "border-greenx bg-greenx text-white" : "border-neutral-200 text-neutral-700 hover:border-greenx hover:text-greenx",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput value={search} onChange={setSearch} placeholder="Search courses or instructors" />
          <FilterSelect value={sort} onChange={setSort} options={sortOptions} label="Sort courses" />
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl">
        <p className="mb-4 text-sm text-muted-foreground">
          {visible.length} course{visible.length === 1 ? "" : "s"} found
        </p>
        {visible.length === 0 ? (
          <EmptyState title="No courses match your search" message="Try another keyword or category." />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                href={`/courses/${course.id}`}
                instructorName={findById(data.instructors, course.instructorId)?.fullName}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
