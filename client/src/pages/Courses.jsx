import { useState } from "react";
import CourseList from "../components/course/CourseList";

export default function Courses() {
  const [query, setQuery] = useState("");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Courses</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses"
          aria-label="Search courses"
          className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted/70 focus:border-fg/40 focus:outline-none sm:w-64"
        />
      </div>
      <CourseList query={query} />
    </div>
  );
}
