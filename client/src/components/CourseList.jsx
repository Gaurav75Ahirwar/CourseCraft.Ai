import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { useCourseSync } from "../hooks/useCourseSync";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import ProgressBar from "./ProgressBar";
import CourseMenu from "./CourseMenu";

const REVEAL =
  "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 [@media(hover:none)]:opacity-100";

export default function CourseList({ limit, title, query = "" }) {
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
  const filtered = q
    ? courses.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.tags?.some((t) => t.toLowerCase().includes(q)),
      )
    : courses;

  const visible = limit ? filtered.slice(0, limit) : filtered;
  const hasMore = limit && filtered.length > limit;

  return (
    <section>
      {(title || hasMore) && (
        <div className="mb-4 flex items-end justify-between gap-4">
          {title ? <h3 className="text-xl font-bold">{title}</h3> : <span />}
          {hasMore && (
            <Link
              to="/courses"
              className="text-sm font-medium text-muted hover:text-fg hover:underline"
            >
              View all courses
            </Link>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="text-muted">No courses match "{query}".</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((c) => (
            <div
              key={c._id}
              className="group relative flex h-full flex-col rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-fg/30 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Link
                to={`/courses/${c._id}`}
                className="flex flex-1 flex-col p-5"
              >
                <p className="line-clamp-2 pr-8 text-base font-bold leading-snug">
                  {c.title}
                </p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {c.description}
                </p>

                <div className="mt-auto space-y-3 pt-4">
                  {c.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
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
                  {c.lessonCount > 0 && (
                    <div>
                      <ProgressBar done={c.doneCount} total={c.lessonCount} />
                      <p className="mt-1.5 text-xs text-muted">
                        {c.doneCount} of {c.lessonCount} lessons read
                      </p>
                    </div>
                  )}
                </div>
              </Link>

              <CourseMenu
                course={c}
                className={`absolute right-2 top-2 ${REVEAL}`}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
