import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import { useCourseSync } from "../../hooks/useCourseSync";
import LoadingSpinner from "../ui/LoadingSpinner";
import ErrorMessage from "../ui/ErrorMessage";
import CourseCard from "./CourseCard";

export default function CourseList({ query = "" }) {
  const { version } = useCourseSync();
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api
      .getCourses()
      .then((data) => {
        if (!cancelled) setCourses(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [version]);

  if (error) return <ErrorMessage message={error} />;
  if (!courses) return <LoadingSpinner text="Loading courses..." />;

  if (courses.length === 0) {
    return (
      <p className="text-muted">
        No courses yet. Create your first one from the dashboard.
      </p>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = q
    ? courses.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.tags?.some((t) => t.toLowerCase().includes(q)),
      )
    : courses;

  if (visible.length === 0) {
    return <p className="text-muted">No courses match "{query}".</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {visible.map((c) => (
        <CourseCard key={c._id} course={c} />
      ))}
    </div>
  );
}
