import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";

export default function CourseList({ limit, title = "Your courses" }) {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getCourses()
      .then(setCourses)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorMessage message={error} />;
  if (!courses) return <LoadingSpinner text="Loading courses..." />;

  if (courses.length === 0) {
    return (
      <p className="text-muted">
        No courses yet. Create your first one from the dashboard.
      </p>
    );
  }

  const visible = limit ? courses.slice(0, limit) : courses;
  const hasMore = limit && courses.length > limit;

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h3 className="text-xl font-bold">{title}</h3>
        {hasMore && (
          <Link
            to="/courses"
            className="text-sm font-medium text-muted hover:text-fg hover:underline"
          >
            View all courses
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((c) => (
          <Link
            key={c._id}
            to={`/courses/${c._id}`}
            className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-fg/30 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <p className="line-clamp-2 text-base font-bold leading-snug">
              {c.title}
            </p>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
              {c.description}
            </p>
            {c.tags?.length > 0 && (
              <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                {c.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-page px-2.5 py-0.5 text-xs text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
